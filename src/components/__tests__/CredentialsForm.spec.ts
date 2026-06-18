import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import CredentialsForm from '../auth/CredentialsForm.vue'

describe('CredentialsForm', () => {
  it('shows only email and password in sign-in mode', () => {
    const wrapper = mount(CredentialsForm, {
      props: { mode: 'signin', loading: false, error: null },
    })

    expect(wrapper.findAll('input')).toHaveLength(2)
    expect(wrapper.find('button').text()).toBe('Sign in')
  })

  it('adds the full name field in register mode', () => {
    const wrapper = mount(CredentialsForm, {
      props: { mode: 'register', loading: false, error: null },
    })

    expect(wrapper.findAll('input')).toHaveLength(3)
    expect(wrapper.find('button').text()).toBe('Create account')
  })

  it('emits submit with the entered (trimmed) credentials', async () => {
    const wrapper = mount(CredentialsForm, {
      props: { mode: 'signin', loading: false, error: null },
    })

    const inputs = wrapper.findAll('input')
    await inputs[0]!.setValue('  jwt@example.com  ')
    await inputs[1]!.setValue('secret1')

    await wrapper.find('form').trigger('submit')

    const emitted = wrapper.emitted('submit')
    expect(emitted).toHaveLength(1)
    expect(emitted![0]![0]).toEqual({ fullName: '', email: 'jwt@example.com', password: 'secret1' })
  })

  it('shows the error message when provided', () => {
    const wrapper = mount(CredentialsForm, {
      props: { mode: 'signin', loading: false, error: 'Invalid email or password.' },
    })

    expect(wrapper.text()).toContain('Invalid email or password.')
  })
})
