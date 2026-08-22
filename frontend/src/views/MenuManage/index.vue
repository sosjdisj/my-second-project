<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListInput title="菜单名：" v-model:filters="filters.menuName" placeholder="输入菜单名" />
            <ListInput title="菜单描述：" v-model:filters="filters.menuDesc" placeholder="输入菜单描述" />
            <ListInput title="路由路径：" v-model:filters="filters.routePath" placeholder="输入路由路径" />
            <ListInput title="组件路径：" v-model:filters="filters.componentPath" placeholder="输入组件路径" />
            <ListAselect title="菜单状态：" v-model:filters="filters.menuStatus" :options="options1" placeholder="选择菜单状态" />
            <ListAselect title="是否隐藏：" v-model:filters="filters.hidden" :options="options2" placeholder="选择隐藏状态" />
        </Container>

        <ContentBox @refresh="refreshMenu">
            <TableOperations :can-delete="hasSelected" :can-edit="!tableLoading" :can-view="!tableLoading"
                :show-add="hasPermission('menu:create')" :show-edit="hasPermission('menu:update')" :show-delete="hasPermission('menu:delete')"
                :delete-loading="state.loading" @add="handleModalOpen(true)" @delete="start"
                @edit="openEditModalAndLoadData" @view="handleView" />

            <ViewModal :title="title" :text="text" :open="open" @update:open="handleOpen" :name="name" />

            <CommonAddModal @update:open="handleModalOpen" @add:data="handleAdd" @update:data="updateForm"
                :formControls="formControls" :open="modalOpen" :editData="editData[0]" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="menuList" :checkStrictly="false" :pagination="paginationInfo">

            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'menuDesc'">
                    <span class="menuDesc-span">
                        {{ record.menuDesc }}
                    </span>
                </template>

                <template v-if="column.dataIndex === 'menuStatus'">
                    <span class="status-tag" :class="getStatusClass(record.menuStatus)">
                        {{ record.menuStatus }}
                    </span>
                </template>

                <template v-if="column.dataIndex === 'hidden'">
                    <TableSwitchCell v-model:checked="record.hidden"
                        @change="(val: boolean) => handSwitch(record._id, val)" />
                </template>

                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id" @view="handleView(record.menuDesc, record.menuName)"
                        @edit="openEditModalAndLoadData(record._id)" @delete="onDelete"
                        :showView="hasPermission('menu:view')" :showEdit="hasPermission('menu:update')" :showDelete="hasPermission('menu:delete')" />
                </template>
            </template>

        </SelectableTable>
    </div>
</template>

<script lang="ts" setup>
    import Container from '@/components/layout/Container.vue'
    import ContentBox from '@/components/ui/ContentBox.vue'
    import ListAselect from '@/components/ui/ListAselect.vue'
    import ListInput from '@/components/ui/ListInput.vue'
    import SelectableTable from '@/components/ui/SelectableTable.vue'
    import TableOperations from '@/components/ui/TableOperations.vue'
    import TableActionButtons from '@/components/ui/TableActionButtons.vue'
    import TableSwitchCell from '@/components/ui/TableSwitchCell.vue'
    import ViewModal from '@/components/ui/ViewModal.vue'
    import CommonAddModal from '@/components/business/CommonAddModal.vue'
    import { onMounted } from 'vue'
    import { useMenuManage } from './useMenuManage'

    const { filters, menuList, toggle, tableLoading, state, hasSelected, hasPermission, start,
        open, name, title, text, columns, options1, options2, formControls, modalOpen, editData,
        handleView, handSearch, handReset, refreshMenu, handleOpen, onSelectChange,
        onDelete, getStatusClass, getMenuList, handSwitch, handleModalOpen, handleAdd, updateForm,
        openEditModalAndLoadData, paginationInfo
    } = useMenuManage()

    onMounted(async () => {
        await getMenuList()
    })
</script>

<style lang="less" scoped>
    .text-ellipsis {
        display: inline-block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .menuDesc-span {
        width: 100px;
        .text-ellipsis
    }

    .status-tag {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 500;
    }

    .status-active {
        background-color: #f6ffed;
        color: #52c41a;
        border: 1px solid #b7eb8f;
    }

    .status-disabled {
        background-color: #fff2f0;
        color: #ff4d4f;
        border: 1px solid #ffccc7;
    }
</style>