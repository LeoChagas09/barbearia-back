import { CreateUserInput, IUser } from "../entities/userEntity";
import { prisma } from "../lib/prisma";

export class UserRepository {
  // Método para inserir um novo usuário
  async insert(data: CreateUserInput): Promise<IUser> {
    const newUser = await prisma.user.create({ data });
    return newUser;
  }

  async findLogin(email: string): Promise<IUser | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  }
}
