export interface RespostaConsentimentoLGPD {
  accepted: boolean;
}

export interface RespostaCadastroBiometria {
  success: boolean;
  message: string;
}

export async function verificarConsentimentoLGPD(): Promise<RespostaConsentimentoLGPD> {
  const resposta = await fetch("/api/lgpd/consent/status", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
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

  const resposta = await fetch("/api/biometric/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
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