const UserModel = require('../src/models/user.model');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

describe('User Model', () => {
  beforeAll(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const userData = {
        email: 'model@example.com',
        name: 'Model User'
      };

      const user = await UserModel.create(userData);

      expect(user).toHaveProperty('id');
      expect(user.email).toBe(userData.email);
      expect(user.name).toBe(userData.name);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = await UserModel.findAll();
      expect(Array.isArray(users)).toBe(true);
    });
  });

  describe('findById', () => {
    it('should find a user by id', async () => {
      const user = await UserModel.create({
        email: 'findbyid@example.com',
        name: 'Find By Id'
      });

      const foundUser = await UserModel.findById(user.id);
      expect(foundUser).not.toBeNull();
      expect(foundUser.id).toBe(user.id);
    });
  });

  describe('findByEmail', () => {
    it('should find a user by email', async () => {
      const email = 'findbyemail@example.com';
      await UserModel.create({
        email,
        name: 'Find By Email'
      });

      const foundUser = await UserModel.findByEmail(email);
      expect(foundUser).not.toBeNull();
      expect(foundUser.email).toBe(email);
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const user = await UserModel.create({
        email: 'update@example.com',
        name: 'Original Name'
      });

      const updatedUser = await UserModel.update(user.id, {
        name: 'Updated Name'
      });

      expect(updatedUser.name).toBe('Updated Name');
    });
  });

  describe('delete', () => {
    it('should delete a user', async () => {
      const user = await UserModel.create({
        email: 'delete@example.com',
        name: 'Delete User'
      });

      await UserModel.delete(user.id);

      const foundUser = await UserModel.findById(user.id);
      expect(foundUser).toBeNull();
    });
  });
});

