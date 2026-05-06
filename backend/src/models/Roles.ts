import mongoose, { Schema, Document } from 'mongoose';

export interface IRole extends Document {
    roleName: string;
    roleCode: string;
    roleStatus: string;
    deleted: boolean;
    createTime: Date;
    updateTime: Date;
    roleDesc: string;
}

const RoleSchema: Schema = new Schema({
    roleName: {
        type: String,
        required: [true, '角色名称不能为空'],
        trim: true
    },
    roleCode: {
        type: String,
        required: [true, '角色编码不能为空'],
        unique: true,
        uppercase: true,
        trim: true
    },
    roleStatus: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE'],
        default: 'ACTIVE',
        required: [true, '角色状态不能为空']
    },
    deleted: {
        type: Boolean,
        default: false
    },
    createTime: {
        type: Date,
        default: Date.now
    },
    updateTime: {
        type: Date,
        default: Date.now
    },
    roleDesc: {
        type: String,
        default: '',
        trim: true
    }
}, {
    timestamps: {
        createdAt: 'createTime',
        updatedAt: 'updateTime'
    }
});

const Role = mongoose.model<IRole>('Roles', RoleSchema);
export default Role;