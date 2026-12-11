import {loginSchema, registerSchema} from '../src/features/auth/schemas';

describe('authentication schemas', () => {
  test('requires both login credentials', () => {
    expect(loginSchema.safeParse({username: '', password: ''}).success).toBe(false);
    expect(
      loginSchema.safeParse({username: 'emilys', password: 'emilyspass'}).success,
    ).toBe(true);
  });

  test('rejects invalid registration and mismatched passwords', () => {
    const result = registerSchema.safeParse({
      firstName: 'A',
      lastName: 'Reader',
      email: 'not-an-email',
      username: 'ab',
      password: 'password1',
      confirmPassword: 'password2',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map(issue => issue.path[0])).toEqual(
        expect.arrayContaining(['firstName', 'email', 'username', 'confirmPassword']),
      );
    }
  });
});
