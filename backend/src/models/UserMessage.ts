import mongoose, { Schema, Document } from 'mongoose';

export interface IUserMessage extends Document {
    userId: number,
    content: string,
    timestamp: Date,
    deleted: boolean
}

const UserMessageSchema: Schema = new Schema({
    userName: {
        type: String,
        required: true,
        trim: true
    },
    userId: {
        type: Number,
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    timestamp: {
        type: Date,
        default: Date.now()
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

const UserMessage = mongoose.model<IUserMessage>('user_messages', UserMessageSchema);
export default UserMessage;