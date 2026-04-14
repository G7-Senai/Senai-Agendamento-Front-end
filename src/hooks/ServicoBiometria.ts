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

function getUserIdFromToken(): string | null {
  const token = localStorage.getItem("accessToken");
  if (!token) return null;
  try {
    const base64url = token.split(".")[1];
    const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    return payload.id ?? null;
  } catch {
    return null;
  }
}

export async function verificarConsentimentoLGPD(): Promise<RespostaConsentimentoLGPD> {
  const userId = getUserIdFromToken();
  if (!userId) throw new Error("Usuário não autenticado.");

  const resposta = await fetch(`/api/users/${userId}`, {
    method: "GET",
    headers: getHeaders(),
  });

  if (!resposta.ok) {
    throw new Error(`Erro ao verificar consentimento LGPD: ${resposta.status}`);
  }

  const user = await resposta.json();
  return { accepted: !!user.consent_given_at };
}

export async function cadastrarBiometria(
  fotosBase64: string[]
): Promise<RespostaCadastroBiometria> {
  if (!fotosBase64 || fotosBase64.length < 1) {
    throw new Error("É necessária pelo menos 1 foto para o cadastro.");
  }

  const userId = getUserIdFromToken();
  if (!userId) throw new Error("Usuário não autenticado.");

  const resposta = await fetch(`/api/users/biometrics/${userId}/create`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ images: fotosBase64 }),
  });

  if (!resposta.ok) {
    let mensagemErro = "Erro ao registrar biometria.";
    try {
      const dadosErro = await resposta.json();
      mensagemErro = dadosErro.message || mensagemErro;
    } catch {
      // usa mensagem padrão
    }
    throw new Error(mensagemErro);
  }

  return resposta.json();
}

export async function registrarConsentimentoLGPD(dados: {
  version: string;
  accepted: boolean;
}): Promise<void> {
  const userId = getUserIdFromToken();
  if (!userId) throw new Error("Usuário não autenticado.");

  const resposta = await fetch(`/api/users/update/${userId}`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({
      consent_given_at: dados.accepted ? new Date().toISOString() : null,
    }),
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
  const userId = getUserIdFromToken();
  if (!userId) throw new Error("Usuário não autenticado.");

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
