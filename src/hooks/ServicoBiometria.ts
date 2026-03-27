export const LGPD_CONSENT_VERSION = '1.0';

export interface RespostaConsentimentoLGPD {
  accepted: boolean;
}

export interface RespostaCadastroBiometria {
  success: boolean;
  message: string;
}

function getHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  };
}

function getUserId(): string {
  const id = localStorage.getItem("userId");
  if (!id) throw new Error("Usuário não autenticado.");
  return id;
}

export async function verificarConsentimentoLGPD(): Promise<RespostaConsentimentoLGPD> {
  const userId = getUserId();

  const resposta = await fetch(`/api/users/${userId}`, {
    method: "GET",
    headers: getHeaders(),
  });

  if (!resposta.ok) {
    throw new Error(`Erro ao verificar consentimento LGPD: ${resposta.status}`);
  }

  const user = await resposta.json();
  return { accepted: user.consent_given_at !== null && user.consent_given_at !== undefined };
}

export async function cadastrarBiometria(
  fotosBase64: string[]
): Promise<RespostaCadastroBiometria> {
  if (!fotosBase64 || fotosBase64.length !== 3) {
    throw new Error("São necessárias exatamente 3 fotos para o cadastro.");
  }

  // Biometria ainda não implementada no backend (Sprint 5)
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return { success: true, message: "Biometria cadastrada com sucesso (simulação)." };
}

export async function registrarConsentimentoLGPD(_dados: {
  version: string;
  accepted: boolean;
}): Promise<void> {
  const userId = getUserId();

  const resposta = await fetch(`/api/users/update/${userId}`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ consent_given_at: new Date().toISOString() }),
  });

  if (!resposta.ok) {
    let mensagemErro = `Erro ao registrar consentimento LGPD: ${resposta.status}`;
    try {
      const dadosErro = await resposta.json();
      mensagemErro = dadosErro.message || mensagemErro;
    } catch {
      // usa mensagem padrão
    }
    throw new Error(mensagemErro);
  }
}

export async function revogarConsentimentoLGPD(): Promise<void> {
  const userId = getUserId();

  const resposta = await fetch(`/api/users/update/${userId}`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ consent_given_at: null }),
  });

  if (!resposta.ok) {
    let mensagemErro = `Erro ao revogar consentimento LGPD: ${resposta.status}`;
    try {
      const dadosErro = await resposta.json();
      mensagemErro = dadosErro.message || mensagemErro;
    } catch {
      // usa mensagem padrão
    }
    throw new Error(mensagemErro);
  }
}
