import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { User } from '../modules/users/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { createTransport, Transporter } from 'nodemailer';

@Injectable()
export class PasswordService {
  private transporter: Transporter;

  constructor(private readonly userRepository: Repository<User>) {
    // Configuration du transporteur mail
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    this.transporter = createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: 'forcea@example.com',
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  // Mise à jour du mot de passe
  async update(id: number, updatePasswordDto: UpdatePasswordDto) {
    try {
      if (updatePasswordDto.password !== undefined) {
        updatePasswordDto.password = await bcrypt.hash(
          updatePasswordDto.password,
          10,
        );
      }

      const result = await this.userRepository.update(id, updatePasswordDto);

      if (result && result.affected === 0) {
        throw new NotFoundException(`Utilisateur avec id ${id} introuvable`);
      }

      return { message: 'Utilisateur mis à jour avec succès' };
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        "Erreur lors de la mise à jour de l'utilisateur",
      );
    }
  }

  // Envoi d'un email
  async sendEmail(to: string, id: number) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      const info = await this.transporter.sendMail({
        from: '"Forcea" <forcea@ethereal.email>',
        to,
        subject: 'Réinitialisation du mot de passe',
        text: `Cliquez sur le lien suivant pour réinitialiser votre mot de passe: forcea/api/v1/user/password/:${id}`,
        html: `<p>Cliquez sur le lien suivant pour réinitialiser votre mot de passe</p><br><a href='forcea/api/v1/user/password/:${id}'>Cliquez ici</a>`,
      });
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      console.log('Mail envoyé', info.messageId);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      return { messageId: info.messageId };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException("Impossible d'envoyer l'email");
    }
  }
}
