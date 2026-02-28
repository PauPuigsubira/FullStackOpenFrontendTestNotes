const { describe, test, expect, beforeEach } = require('@playwright/test')
const { loginWith, createNote } = require('./helper')

describe('Note App', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')

    await request.post('/api/users', {
      data: {
        name: 'Matti Luukkainen',
        username: 'mluukkai',
        password: 'Sal4in^n'
      }
    })
    await page.goto('/')
  })

  test('front page can be opened', async ({ page }) => {
    const locator = await page.getByText('Notes')
    await expect(locator).toBeVisible()
    await expect(page.getByText('Note app, Department of Computer Science, University of Helsinki 2025')).toBeVisible()
  })

  test('login form can be opened but fails with wrong credentials', async ({page}) => {
    // await page.getByRole('button', { name: 'login' }).click()
    // await page.getByRole('textbox').first().fill('mluukkai')
    // await page.getByRole('textbox').last().fill('salainen')
    // await page.getByRole('button', { name: 'login' }).click()
    await loginWith(page, 'mluukkai', 'salainen')
    await expect(page.getByText('Wrong credentials')).toBeVisible()
  })

  test('login form can be opened and right user can log in', async ({ page }) => {
    // await page.getByRole('button', { name: 'login' }).click()
    // const textboxes = await page.getByRole('textbox').all()
    // await textboxes[0].fill('mluukkai')
    // await textboxes[1].fill('Sal4in^n')
    
    // await page.getByRole('button', { name: 'login' }).click()
    await loginWith(page, 'mluukkai', 'Sal4in^n')     
    await expect(page.getByText('logged-in')).toBeVisible()
  })

  test('(GetByTextId version) login form can be opened and right user can log in', async ({ page }) => {
    // await page.getByRole('button', { name: 'login' }).click()
    // await page.getByTestId('username').fill('mluukkai')
    // await page.getByTestId('password').fill('Sal4in^n')
    // await page.getByRole('button', { name: 'login' }).click()
    await loginWith(page, 'mluukkai', 'Sal4in^n')
    await expect(page.getByText('Matti Luukkainen logged-in')).toBeVisible()
  })

  test('login fails with wrong password', async ({ page }) => {
    // await page.getByRole('button', { name: 'login' }).click()
    // await page.getByTestId('username').fill('mluukkai')
    // await page.getByTestId('password').fill('wrong')
    // await page.getByRole('button', { name: 'login' }).click()
    await loginWith(page, 'mluukkai', 'wrong')
    /* GetByText is not case sensitive */
    await expect(page.getByText('wrong credentials')).toBeVisible()
    
    const errorDiv = await page.locator('.error')
    /* toContainText is case sensitive */
    await expect(errorDiv).toContainText('Wrong credentials')
    await expect(errorDiv).toHaveCSS('border-style', 'solid')
    /* En Playwright los colores deben definirse cómo códigos rgb */
    await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')

    await expect(page.getByText('Matti Luukkainen logged-in')).not.toBeVisible()
  })

  describe('When logged in', () => {
    beforeEach(async ({page}) => {
      // await page.getByRole('button', { name: 'login' }).click()
      // await page.getByTestId('username').fill('mluukkai')
      // await page.getByTestId('password').fill('Sal4in^n')
      // await page.getByRole('button', { name: 'login' }).click()
      await loginWith(page, 'mluukkai', 'Sal4in^n')
    })

    test('a new note can be created', async ({ page }) => {
      // await page.getByRole('button', { name: 'new note' }).click()
      // await page.getByRole('textbox').fill('a note created by playwright')
      // await page.getByRole('button', { name: 'save' }).click()
      await createNote(page, 'a note created by playwright')
      await expect(page.getByText('a note created by playwright')).toBeVisible()
    })

    describe('and a note exists', () => {
      beforeEach(async ({ page }) => {
        // await page.getByRole('button', { name: 'new note' }).click()
        // await page.getByRole('textbox').fill('another note by playwright')
        // await page.getByRole('button', { name: 'save' }).click()
        await createNote(page, 'another note by playwright')
      })
  
      test('importance can be changed', async ({ page }) => {
        await page.getByRole('button', { name: 'make not important' }).click()
        await expect(page.getByText('make important')).toBeVisible()
      })
    })

    describe('and several notes exists', () => {
      beforeEach(async ({ page }) => {
        await createNote(page, 'first note', true)
        await createNote(page, 'second note', true)    
        await createNote(page, 'third note', true)
      })

      test('one of those can be made nonimportant', async ({ page }) => {
        //await page.pause()
        //const otherNoteElement = await page.getByText('first note')
        const otherNoteText = await page.getByText('second note')
        const otherNoteElement = await otherNoteText.locator('..')

        //await otherNoteElement
        await otherNoteElement
          .getByRole('button', { name: 'make not important' }).click()
        await expect(otherNoteElement.getByText('make important')).toBeVisible()
      })
    })
  })
})