import { render, fireEvent } from '@testing-library/vue';
import Antd from 'ant-design-vue';
import LoginForm from '../../../src/modules/auth/components/LoginForm.vue';

describe('LoginForm', () => {
  const renderComponent = () =>
    render(LoginForm, {
      global: {
        plugins: [Antd]
      }
    });

  it('renders email and password inputs', () => {
    const { getByTestId } = renderComponent();
    expect(getByTestId('email-input')).toBeTruthy();
    expect(getByTestId('password-input')).toBeTruthy();
  });

  it('emits submit with credentials', async () => {
    const { getByTestId, emitted } = renderComponent();

    const emailInput = getByTestId('email-input') as HTMLInputElement;
    const passwordInput = getByTestId('password-input') as HTMLInputElement;

    await fireEvent.update(emailInput, 'user@example.com');
    await fireEvent.update(passwordInput, 'secret');
    await fireEvent.click(getByTestId('login-submit'));

    const submitEvents = emitted().submit;
    expect(submitEvents).toBeTruthy();
    expect(submitEvents?.[0][0]).toEqual({ email: 'user@example.com', password: 'secret' });
  });
});
