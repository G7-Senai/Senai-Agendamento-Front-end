export interface RespostaConsentimentoLGPD {
  accepted: boolean;
}

export interface RespostaCadastroBiometria {
  success: boolean;
  message: string;
}

const DEV_SIMULACAO = import.meta.env.DEV;

function getHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  };
}

export async function verificarConsentimentoLGPD(): Promise<RespostaConsentimentoLGPD> {
  if (DEV_SIMULACAO) {
    return { accepted: true };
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
  fotosBase64: string[]
): Promise<RespostaCadastroBiometria> {
  if (!fotosBase64 || fotosBase64.length !== 3) {
    throw new Error("São necessárias exatamente 3 fotos para o cadastro.");
  }

  if (DEV_SIMULACAO) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return { success: true, message: "Biometria cadastrada com sucesso (simulação)." };
  }

  const resposta = await fetch("/api/biometric/register", {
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