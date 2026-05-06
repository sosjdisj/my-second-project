import mongoose, { Schema, Document } from 'mongoose';

// 子菜单接口
export interface IChildMenu extends Document {
    menuName: string;
    routePath: string;
    componentPath: string;
    menuStatus: string;
    hidden: boolean;
    menuDesc: string;
    createTime: Date;
    updateTime: Date;
    deleted: boolean;
    children: IChildMenu[];
}

// 菜单接口
export interface IMenu extends Document {
    menuName: string;
    routePath: string;
    componentPath: string;
    menuStatus: string;
    hidden: boolean;
    menuDesc: string;
    createTime: Date;
    updateTime: Date;
    deleted: boolean;
    children: IChildMenu[];
}

// 子菜单 Schema
const ChildMenuSchema: Schema = new Schema({
    menuName: {
        type: String,
        required: [true, '菜单名称不能为空'],
        trim: true
    },
    routePath: {
        type: String,
        trim: true,
        default: ''
    },
    componentPath: {
        type: String,
        required: [true, '组件路径不能为空'],
        trim: true
    },
    menuStatus: {
        type: String,
        enum: ['启用', '禁用'],
        default: '启用',
        required: [true, '菜单状态不能为空']
    },
    hidden: {
        type: Boolean,
        default: false,
        required: [true, '隐藏状态不能为空']
    },
    menuDesc: {
        type: String,
        trim: true,
        default: ''
    },
    createTime: {
        type: Date,
        required: [true, '创建时间不能为空'],
        default: Date.now
    },
    updateTime: {
        type: Date,
        required: [true, '更新时间不能为空'],
        default: Date.now
    },
    deleted: {
        type: Boolean,
        default: false,
    },
    children: {
        type: [this], // 支持无限嵌套
        default: []
    }
}, {
    timestamps: {
        createdAt: 'createTime',
        updatedAt: 'updateTime'
    }
});

// 菜单 Schema
const MenuSchema: Schema = new Schema({
    menuName: {
        type: String,
        required: [true, '菜单名称不能为空'],
        trim: true,
        index: true
    },
    routePath: {
        type: String,
        trim: true,
        default: ''
    },
    componentPath: {
        type: String,
        required: [true, '组件路径不能为空'],
        trim: true
    },
    menuStatus: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE'],
        default: '启用',
        required: [true, '菜单状态不能为空']
    },
    hidden: {
        type: Boolean,
        default: false,
        required: [true, '隐藏状态不能为空']
    },
    menuDesc: {
        type: String,
        trim: true,
        default: ''
    },
    createTime: {
        type: Date,
        required: [true, '创建时间不能为空'],
        default: Date.now
    },
    updateTime: {
        type: Date,
        required: [true, '更新时间不能为空'],
        default: Date.now
    },
    deleted: {
        type: Boolean,
        default: false,
    },
    children: {
        type: [ChildMenuSchema],
        default: []
    }
}, {
    timestamps: {
        createdAt: 'createTime',
        updatedAt: 'updateTime'
    }
});

// 创建索引
MenuSchema.index({ menuName: 1 });
MenuSchema.index({ menuStatus: 1 });
MenuSchema.index({ hidden: 1 });

const Menu = mongoose.model<IMenu>('Menus', MenuSchema);
export default Menu;