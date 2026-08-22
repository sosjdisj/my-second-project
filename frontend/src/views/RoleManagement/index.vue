<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListInput title="角色名：" v-model:filters="filters.roleName" placeholder="输入角色名" />
            <ListInput title="角色编码：" v-model:filters="filters.roleCode" placeholder="输入角色编码" />
            <ListInput title="角色描述：" v-model:filters="filters.roleDesc" placeholder="输入角色描述" />
            <ListAselect title="角色状态" v-model:filters="filters.roleStatus" :options="options" placeholder="选择角色状态" />
        </Container>

        <ContentBox @refresh="refreshRole">
            <TableOperations :can-delete="hasSelected" :can-edit="!tableLoading" :can-view="!tableLoading"
                :show-add="hasPermission('role:create')" :show-edit="hasPermission('role:update')" :show-delete="hasPermission('role:delete')"
                :delete-loading="state.loading" @add="handleModalOpen(true)" @delete="start"
                @edit="openEditModalAndLoadData" @view="handleView" />
            <ExportButton :loading="exportLoading" @click="openExportModal" />

            <ViewModal :title="title" :text="text" :open="open" @update:open="handleOpen" :name="name" />

            <CommonAddModal @update:open="handleModalOpen" @add:data="handleAdd" @update:data="updateForm"
                :formControls="formControls" :open="modalOpen" :editData="editData[0]" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="roleList" :pagination="paginationInfo">

            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'roleDesc'">
                    <span class="roleDesc-span">{{ record.roleDesc }}</span>
                </template>

                <template v-if="column.dataIndex === 'roleStatus'">
                    <span class="status-tag" :class="getStatusClass(record.roleStatus)">
                        {{ record.roleStatus }}
                    </span>
                </template>

                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id" @view="handleView(record.roleDesc, record.roleName)"
                        @edit="openEditModalAndLoadData(record._id)" @delete="onDelete"
                        :showView="hasPermission('role:view')" :showEdit="hasPermission('role:update')" :showDelete="hasPermission('role:delete')" />
                </template>
            </template>

        </SelectableTable>

        <ExportModal :visible="modalVisible" :loading="exportLoading" :range="exportRange"
            :checked="checkedFields" :columns="exportableColumns" @update:range="exportRange = $event"
            @update:checked="checkedFields = $event" @export="doExport('角色管理')" @close="closeExportModal" />
    </div>
</template>

<script lang="ts" setup>
    import Container from '@/components/layout/Container.vue'
    import ListInput from '@/components/ui/ListInput.vue'
    import ListAselect from '@/components/ui/ListAselect.vue'
    import ContentBox from '@/components/ui/ContentBox.vue'
    import TableOperations from '@/components/ui/TableOperations.vue'
    import ViewModal from '@/components/ui/ViewModal.vue'
    import SelectableTable from '@/components/ui/SelectableTable.vue'
    import TableSwitchCell from '@/components/ui/TableSwitchCell.vue'
    import TableActionButtons from '@/components/ui/TableActionButtons.vue'
    import TableAvatarColumn from '@/components/ui/TableAvatarColumn.vue'
    import CommonAddModal from '@/components/business/CommonAddModal.vue'
    import ExportModal from '@/components/ui/ExportModal.vue'
    import ExportButton from '@/components/ui/ExportButton.vue'
    import { useRoleManagement } from '@/views/RoleManagement/useRoleManagement'
    import { onMounted } from 'vue'

    const { filters, roleList, toggle, options, tableLoading, state, hasSelected, hasPermission, start,
        open, name, title, text, columns, formControls, modalOpen, editData,
        handleView, handSearch, handReset, refreshRole, handleOpen, onSelectChange,
        onDelete, getStatusClass, getRoleList, handleModalOpen, handleAdd, updateForm, openEditModalAndLoadData, paginationInfo,
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useRoleManagement()

    onMounted(async () => {
        await getRoleList()
    })
</script>

<style lang="less" scoped>
    .text-ellipsis {
        display: inline-block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .roleDesc-span {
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