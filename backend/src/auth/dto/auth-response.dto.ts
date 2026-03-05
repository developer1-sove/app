export interface AuthResponseUserDto {
  id: string;
  email: string | null;
}

export interface AuthResponseDto {
  accessToken: string | null;
  refreshToken: string | null;
  expiresIn: number | null;
  tokenType: string;
  user: AuthResponseUserDto;
  requiresEmailConfirmation: boolean;
}
