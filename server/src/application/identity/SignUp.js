import crypto from 'node:crypto';
import { Student } from '../../domain/identity/Student.js';
import { Account, ACCOUNT_TYPES } from '../../domain/identity/Account.js';
import { Profile } from '../../domain/identity/Profile.js';
import { AccountAlreadyExistsError } from '../../domain/identity/errors.js';

export class SignUp {
  constructor({ studentRepository, passwordHasher, mailer, clock, pinGenerator = null, idGenerator = null }) {
    this.studentRepo = studentRepository;
    this.hasher = passwordHasher;
    this.mailer = mailer;
    this.clock = clock;
    this.pinGenerator = pinGenerator || (() => String(Math.floor(1000 + Math.random() * 9000)));
    this.idGenerator = idGenerator || (() => crypto.randomUUID());
  }

  async execute({ name, email, password, specialty, skills, accountType = ACCOUNT_TYPES.STUDENT }) {
    const existing = await this.studentRepo.findByEmail(email);
    if (existing) {
      throw new AccountAlreadyExistsError(email);
    }

    const passwordHash = await this.hasher.hash(password);
    const isDedicatedAdmin = email.trim().toLowerCase() === 'admin@teammatch.edu' || email.trim().toLowerCase() === 'admin@teammatch.app';
    const effectiveAccountType = isDedicatedAdmin ? ACCOUNT_TYPES.ADMIN : accountType;
    const effectiveIsVerified = isDedicatedAdmin ? true : false;

    // 4-digit PIN for instant email verification & auto-approval
    const verificationToken = isDedicatedAdmin ? '1234' : this.pinGenerator();
    const now = this.clock ? this.clock.now() : new Date();
    const tokenExpiresAt = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutes

    const account = new Account({
      email,
      passwordHash,
      accountType: effectiveAccountType,
      isEmailVerified: effectiveIsVerified,
      verificationToken,
      verificationTokenExpiresAt: tokenExpiresAt,
      createdAt: now,
      updatedAt: now,
    });

    const profile = new Profile({
      specialty,
      skills,
    });

    const studentId = this.idGenerator();
    const student = new Student({
      id: studentId,
      name,
      account,
      profile,
    });

    await this.studentRepo.save(student);

    if (this.mailer) {
      await this.mailer.sendVerificationEmail(account.email, verificationToken);
    }

    return student.toPrivateView();
  }
}
