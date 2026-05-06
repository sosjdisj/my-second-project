import mongoose, { Schema, Document } from 'mongoose';

export interface IPermission extends Document {
    permissionName: string;
    permissionCode: string;
    moduleName: string;
    permissionStatus: string;
    deleted: boolean;
    createTime: Date;
    updateTime: Date;
}

const PermissionSchema: Schema = new Schema({
    permissionName: {
        type: String,
        required: [true, '权限名称不能为空'],
        trim: true
    },
    permissionCode: {
        type: String,
        required: [true, '权限编码不能为空'],
        unique: true,
        trim: true
    },
    moduleName: {
        type: String,
        required: [true, '模块名称不能为空'],
        trim: true
    },
    permissionStatus: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE'],
        default: 'ACTIVE',
        required: [true, '权限状态不能为空']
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
    }
}, {
    timestamps: {
        createdAt: 'createTime',
        updatedAt: 'updateTime'
    }
});

const Permission = mongoose.model<IPermission>('Permissions', PermissionSchema);
export default Permission;