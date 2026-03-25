import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRegisterDto } from './dto/create-register.dto';
import { UpdateRegisterDto } from './dto/update-register.dto';
import { RemoveRegisterDto } from './dto/remove-register.dto';
import { User } from '../modules/users/entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class RegisterService {
  constructor(
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createRegisterDto: CreateRegisterDto) {
    try {
      const hashedPassword: string = await bcrypt.hash(
        createRegisterDto.password,
        10,
      );

      const newUser = this.userRepository.create({
        firstName: createRegisterDto.firstName,
        lastName: createRegisterDto.lastName,
        email: createRegisterDto.email,
        password: hashedPassword,
      });

      await this.userRepository.save(newUser);

      return {
        message: 'Utilisateur créé avec succès',
        user: newUser,
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(
        'Erreur lors de la création de l’utilisateur',
      );
    }
  }
  async update(id: string, updateRegisterDto: UpdateRegisterDto) {
    try {
      // Si un nouveau mot de passe est fourni, le hasher
      if (updateRegisterDto.password !== undefined) {
        updateRegisterDto.password = await bcrypt.hash(
          updateRegisterDto.password,
          10,
        );
      }

      const result = await this.userRepository.update(id, updateRegisterDto);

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

  async remove(removeRegisterDto: RemoveRegisterDto) {
    try {
      const result = await this.userRepository.delete(removeRegisterDto.id);
      if (result && result.affected === 0) {
        throw new NotFoundException(
          `Utilisateur avec id ${removeRegisterDto.id} introuvable`,
        );
      }

      return { message: 'Utilisateur supprimé avec succès' };
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        'Erreur lors de la suppression de l’utilisateur',
      );
    }
  }
}
