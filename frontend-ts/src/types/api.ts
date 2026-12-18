export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  total?: number;
  count?: number;
  authenticated?: boolean;
  token?: string;
  access_token?: string;
}

export interface ApiErrorShape {
  status: number;
  message: string;
}
