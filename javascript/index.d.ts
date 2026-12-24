/** Type definitions for the ONOMARK API client. */

export declare const DEFAULT_BASE_URL: string;

export interface Envelope<T> {
  data: T;
  credits_charged: number;
  balance_after: number;
  latency_ms: number;
}

export interface VatRequest {
  country_code: string;
  vat_number: string;
  requester_country_code?: string;
  requester_vat_number?: string;
}

export interface VatResult {
  valid: boolean;
  country_code: string;
  vat_number: string;
  company_name: string | null;
  company_address: string | null;
  consultation_number: string | null;
  checked_at: string;
}

export interface IbanResult {
  valid: boolean;
  reason?: string;
  country: string;
  check_digits: string;
  sepa_zone: boolean;
  length: number;
  expected_length?: number;
}

export interface EmailResult {
  format_valid: boolean;
  domain: string | null;
  mx_found: boolean;
  accepts_mail: boolean | null;
  note: string;
}

export interface CompanyData {
  name: string | null;
  address: string | null;
  country_code: string;
}

export interface SmeBundleResult {
  vat: VatResult;
  iban: IbanResult;
  email: EmailResult;
  company: CompanyData | null;
}

export type TrademarkVerdict = 'conflict' | 'high_risk' | 'review' | 'clear';

export interface TrademarkMatch {
  country: 'US' | 'EU' | 'CA' | 'SG' | 'BR' | 'CL' | 'CO' | 'PE' | 'EC';
  denominacion: string;
  titular: string | null;
  clases: unknown;
  estado_registro: string | null;
  similitud: number | null;
}

export interface TrademarkResult {
  query: string;
  countries: string[];
  verdict: TrademarkVerdict;
  matches: TrademarkMatch[];
  explanation: string;
  total_matches: number;
  truncated: boolean;
}

export interface TrademarkSearchInput {
  name: string;
  countries?: Array<'US' | 'CA'>;
  limit?: number;
}

export interface SmeBundleInput {
  vat: VatRequest;
  iban: string;
  email: string;
}

export interface OnomarkOptions {
  baseUrl?: string;
  fetch?: typeof fetch;
}

export declare class OnomarkError extends Error {
  status: number;
  code: string;
  detail: string;
  body: unknown;
  constructor(status: number, body: unknown);
}

export declare class Onomark {
  constructor(apiKey: string, options?: OnomarkOptions);
  validateVat(input: VatRequest): Promise<Envelope<VatResult>>;
  validateIban(input: string | { iban: string }): Promise<Envelope<IbanResult>>;
  validateEmail(input: string | { email: string }): Promise<Envelope<EmailResult>>;
  bundleSme(input: SmeBundleInput): Promise<Envelope<SmeBundleResult>>;
  searchTrademarks(input: TrademarkSearchInput): Promise<Envelope<TrademarkResult>>;
}

export default Onomark;
