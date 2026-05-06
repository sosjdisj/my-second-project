import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IRolePermissions extends Document {
    roleId: Types.ObjectId;
    permissionIds: Types.ObjectId[];
    createTime: Date;
    updateTime: Date;
    deleted: boolean;
}

const RolePermissionsSchema: Schema = new Schema({
    roleId: {
        type: Types.ObjectId,
        required: [true, '角色ID不能为空'],
        unique: true
    },
    permissionIds: {
        type: [Schema.Types.ObjectId],
        ref: 'Permission',
        required: [true, '权限列表不能为空'],
        default: []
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
})

const RolePermissions = mongoose.model<IRolePermissions>('role_permissions', RolePermissionsSchema);
export default RolePermissions;