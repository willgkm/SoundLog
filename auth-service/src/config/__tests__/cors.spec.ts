import { corsConfig } from '../cors';

describe('cors configuration', () => {
  it('allows expected origins and headers', () => {
    expect(corsConfig.origin).toBe('*');
    expect(corsConfig.methods).toEqual(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
    expect(corsConfig.allowedHeaders).toContain('Authorization');
  });
});
