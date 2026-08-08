import mongoose from 'mongoose'
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import logger from '@/utils/logger'

dotenv.config();

/**
 * 连接 MongoDB 数据库
 */
const connectDB = async () => {
    try {
        // 连接 MongoDB（本地地址，testDB 是数据库名）
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/myblog';
        const conn = await mongoose.connect(mongoURI);

        logger.info(`MongoDB 连接成功: ${conn.connection.host}`);
    } catch (error) {
        logger.error('MongoDB 连接失败:', error)
    }
};

const adapter = new PrismaMariaDb({
    host: "localhost",
    user: "root",
    password: '2369',
    database: "myblog",
    connectionLimit: 10,
    allowPublicKeyRetrieval: true 
});

const prisma = new PrismaClient({ adapter });

export { connectDB, prisma };