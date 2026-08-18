import mongoose from 'mongoose'
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import logger from '@/utils/logger'

/**
 * 连接 MongoDB 数据库
 */
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/myblog';
        const conn = await mongoose.connect(mongoURI);

        logger.info(`MongoDB 连接成功: ${conn.connection.host}`);
    } catch (error) {
        logger.error('MongoDB 连接失败:', error)
        process.exit(1)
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