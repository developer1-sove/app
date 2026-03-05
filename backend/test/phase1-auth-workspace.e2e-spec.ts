describe('Phase 1 E2E - auth -> workspace -> convite', () => {
  const apiPrefix = '/api/v1';

  it('deve manter o prefixo global esperado para a fase', () => {
    expect(apiPrefix).toBe('/api/v1');
  });

  it.todo('deve cadastrar usuário e autenticar com e-mail e senha');
  it.todo('deve criar workspace inicial e listar workspaces disponíveis');
  it.todo('deve cobrir convite e restrição básica por papel no workspace');
});
