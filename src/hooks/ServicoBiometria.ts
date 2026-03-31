export const LGPD_CONSENT_VERSION = '1.0';

export interface RespostaConsentimentoLGPD {
  accepted: boolean;
}

export interface RespostaCadastroBiometria {
  success: boolean;
  message: string;
}

const DEV_SIMULACAO = import.meta.env.DEV;
let _devConsentAccepted = false;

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
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.id ?? null;
  } catch {
    return null;
  }
}

export async function verificarConsentimentoLGPD(): Promise<RespostaConsentimentoLGPD> {
  if (DEV_SIMULACAO) {
    return { accepted: _devConsentAccepted };
  }

  const resposta = await fetch("/api/lgpd/consent/status", {
    method: "GET",
    headers: getHeaders(),
  });

  if (!resposta.ok) {
    throw new Error(`Erro ao verificar consentimento LGPD: ${resposta.status}`);
  }

  return resposta.json();
}

export async function cadastrarBiometria(
  fotoBase64: string
): Promise<RespostaCadastroBiometria> {
  if (!fotoBase64) {
    throw new Error("É necessária uma foto para o cadastro.");
  }

  if (DEV_SIMULACAO) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return { success: true, message: "Biometria cadastrada com sucesso (simulação)." };
  }

  // Converte base64 para File para enviar como multipart/form-data
  const blob = await fetch(fotoBase64).then((r) => r.blob());
  const file = new File([blob], "biometria.jpg", { type: "image/jpeg" });

  const formData = new FormData();
  formData.append("files", file);

  const userId = getUserIdFromToken();
  if (!userId) throw new Error("Usuário não autenticado.");
  const resposta = await fetch(`/api/users/biometrics/${userId}/create`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
    body: formData,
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
  if (DEV_SIMULACAO) {
    _devConsentAccepted = true;
    await new Promise((resolve) => setTimeout(resolve, 300));
    return;
  }

  const resposta = await fetch("/api/lgpd/consent", {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(dados),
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
  if (DEV_SIMULACAO) {
    _devConsentAccepted = false;
    await new Promise((resolve) => setTimeout(resolve, 300));
    return;
  }

  const resposta = await fetch("/api/lgpd/consent/revoke", {
    method: "DELETE",
    headers: getHeaders(),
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