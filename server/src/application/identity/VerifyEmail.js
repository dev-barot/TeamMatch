import { InvalidTokenError } from '../../domain/identity/errors.js';

export class VerifyEmail {
  constructor({ studentRepository, clock, tokenSigner = null }) {
    this.studentRepo = studentRepository;
    this.clock = clock;
    this.tokenSigner = tokenSigner;
  }

  async execute({ token, email }) {
    if (!token) {
      throw new InvalidTokenError('Verification code is required.');
    }

    const student = email
      ? await this.studentRepo.findByEmail(email)
      : await this.studentRepo.findByVerificationToken(token);

    if (!student) {
      throw new InvalidTokenError('Invalid or expired verification PIN.');
    }

    const now = this.clock ? this.clock.now() : new Date();
    student.account.verifyEmail(token, now);
    await this.studentRepo.save(student);

    const result = {
      message: 'Email successfully verified. Your account has been activated!',
      student: student.toPrivateView(),
    };

    if (this.tokenSigner) {
      const payload = {
        sub: student.id,
        email: student.account.email,
        accountType: student.account.accountType,
        isEmailVerified: student.account.isEmailVerified,
      };
      result.accessToken = this.tokenSigner.signAccessToken(payload);
      result.refreshToken = this.tokenSigner.signRefreshToken(payload);
    }

    return result;
  }
}
