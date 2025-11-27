import { getDatabase } from '../config/database.js';
import { v5 as uuidv5 } from 'uuid';

const UUID_NAMESPACE = '1b671a64-40d5-491e-99b0-da01ff000000';

export class User {
  static collection() {
    return getDatabase().collection('users');
  }


  static generateUserId(username) {
    const timestamp = Date.now().toString();
    const input = `${username}_${timestamp}`;
    return uuidv5(input, UUID_NAMESPACE);
  }

  static async create(userData) {
    try {
      const user = {
        _id: this.generateUserId(userData.username),
        username: userData.username,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = await this.collection().insertOne(user);
      
      return {
        id: user._id,
        username: user.username,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Username already exists');
      }
      throw error;
    }
  }

  static async findById(id) {
    const user = await this.collection().findOne({ _id: id });
    if (!user) return null;

    return {
      id: user._id,
      username: user.username,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  static async findByUsername(username) {
    const user = await this.collection().findOne({ username });
    if (!user) return null;

    return {
      id: user._id,
      username: user.username,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  static async findAll() {
    const users = await this.collection()
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return users.map(user => ({
      id: user._id,
      username: user.username,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));
  }

  static async update(id, updateData) {
    const update = {
      $set: {
        ...updateData,
        updatedAt: new Date()
      }
    };

    const result = await this.collection().findOneAndUpdate(
      { _id: id },
      update,
      { returnDocument: 'after' }
    );

    if (!result) {
      throw new Error('User not found');
    }

    return {
      id: result._id,
      username: result.username,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt
    };
  }


  static async searchByUsername(username) {
    const users = await this.collection()
      .find({ 
        username: { $regex: username, $options: 'i' } 
      })
      .sort({ username: 1 })
      .toArray();

    return users.map(user => ({
      id: user._id,
      username: user.username,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));
  }

  static async findByIds(ids) {
    const users = await this.collection()
      .find({ _id: { $in: ids } })
      .toArray();

    return users.map(user => ({
      id: user._id,
      username: user.username,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));
  }

  static async delete(id) {
    const result = await this.collection().deleteOne({ _id: id });
    return result.deletedCount > 0;
  }

  static async count() {
    return await this.collection().countDocuments();
  }
}