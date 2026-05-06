import mongoose, { Schema, Document } from 'mongoose';

export interface IBlacklist extends Document {
    userId: number;
    reason: string;
    createTime: Date;
    deleted: boolean;
}

const BlacklistSchema: Schema = new Schema({
    userId: {
        type: Number,
        required: [true, '用户ID不能为空'],
    },
    reason: {
        type: String,
        required: [true, '封禁原因不能为空'],
        trim: true
    },
    createTime: {
        type: Date,
        default: Date.now
    },
    deleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: {
        createdAt: 'createTime',
        updatedAt: 'updateTime'
    }
});

const Blacklist = mongoose.model<IBlacklist>('Blacklist', BlacklistSchema);
export default Blacklist;
