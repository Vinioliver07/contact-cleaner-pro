
import { Contact } from '../types';

/**
 * Normaliza o número para comparação. 
 * Remove tudo que não é dígito e trata o prefixo '55'.
 */
export const normalizePhone = (phone: any): string => {
  if (phone === null || phone === undefined) return '';
  
  // Converte para string e remove tudo que não for número
  let digits = String(phone).replace(/\D/g, '');
  
  // Se o número for brasileiro e tiver o prefixo 55 (12 ou 13 dígitos total)
  if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
    digits = digits.substring(2);
  }
  
  // Se após a limpeza o número for muito curto (menos de 8 dígitos), consideramos inválido
  return digits.length >= 8 ? digits : '';
};

/**
 * Verifica se o número de telefone é minimamente válido.
 */
export const isValidPhone = (phone: any): boolean => {
  const normalized = normalizePhone(phone);
  return normalized.length >= 8;
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
};

/**
 * Identifica duplicatas comparando os números normalizados.
 */
export const flagDuplicates = (contacts: Contact[]): Contact[] => {
  if (!contacts.length) return [];
  
  const phoneCounts = new Map<string, number>();
  
  // Passo 1: Contagem de ocorrências para cada número normalizado
  for (const c of contacts) {
    const p = c.normalizedPhone;
    if (p) {
      phoneCounts.set(p, (phoneCounts.get(p) || 0) + 1);
    }
  }

  // Passo 2: Marca como duplicado se o número aparecer mais de uma vez
  return contacts.map(c => ({
    ...c,
    isDuplicate: !!(c.normalizedPhone && (phoneCounts.get(c.normalizedPhone) || 0) > 1)
  }));
};
