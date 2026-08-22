<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListInput title="用户名：" v-model:filters="filters.username" placeholder="输入用户名" />
            <ListAselect title="账号状态：" v-model:filters="filters.account_status" :options="options"
                placeholder="选择账号状态" />
            <ListInput title="角色名：" v-model:filters="filters.roleName" placeholder="输入角色名" />
        </Container>

        <ContentBox @refresh="refreshUser">
            <TableOperations :can-delete="hasSelected" :can-edit="!tableLoading" :can-view="!tableLoading"
                :show-add="hasPermission('user:create')" :show-edit="hasPermission('user:update')" :show-delete="hasPermission('user:delete')"
                :delete-loading="state.loading" @add="handleModalOpen(true)" @delete="start"
                @edit="openEditModalAndLoadData" @view="handleView" />
            <ExportButton :loading="exportLoading" @click="openExportModal" />

            <ViewModal :title="title" :text="text" :open="open" @update:open="handleOpen" :name="name" />

            <CommonAddModal @update:open="handleModalOpen" @add:data="handleAdd" :formControls="formControls"
                :open="modalOpen" :editData="editData[0]" @update:data="handleUpdata" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="userDataList" :pagination="paginationInfo">

            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'cover'">
                    <TableAvatarColumn :src="record.cover" alt="头像" />
                </template>

                <template v-if="column.dataIndex === 'account_status'">
                    <TableSwitchCell v-model:checked="record.
                        account_status" @change="(val: boolean) => handSwitch(record.user_id, val)" />
                </template>

                <template v-if="column.dataIndex === 'signature'">
                    <span class="signature-span">{{ record.signature }}</span>
                </template>

                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record.user_id"
                        @view="handleView(record.signature, record.username)"
                        @edit="openEditModalAndLoadData(record.user_id)" @delete="onDelete"
                        :showView="hasPermission('user:view')" :showEdit="hasPermission('user:update')" :showDelete="hasPermission('user:delete')" />
                </template>
            </template>

        </SelectableTable>

        <ExportModal :visible="modalVisible" :loading="exportLoading" :range="exportRange"
            :checked="checkedFields" :columns="exportableColumns" @update:range="exportRange = $event"
            @update:checked="checkedFields = $event" @export="doExport('用户管理')" @close="closeExportModal" />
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
    import ViewModal from '@/components/ui/ViewModal.vue'
    import TableAvatarColumn from '@/components/ui/TableAvatarColumn.vue'
    import CommonAddModal from '@/components/business/CommonAddModal.vue'
    import TableSwitchCell from '@/components/ui/TableSwitchCell.vue'
    import ExportModal from '@/components/ui/ExportModal.vue'
    import ExportButton from '@/components/ui/ExportButton.vue'
    import { useUserManagement } from '@/views/UserManagement/useUserManagement'
    import { onMounted } from 'vue'

    const { filters, userDataList, toggle, options, state, hasSelected, hasPermission, tableLoading,
        name, title, text, open, columns, modalOpen, editData, formControls,
        handReset, handSearch, getUserList, refreshUser, handleView, handleUpdata,
        start, handleOpen, onSelectChange, onDelete, handleModalOpen, handleAdd,
        handSwitch, openEditModalAndLoadData, paginationInfo,
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useUserManagement()

    onMounted(async () => {
        await getUserList()
    })
</script>

<style lang="less" scoped>
    .text-ellipsis {
        display: inline-block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .signature-span {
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

    .status-locked {
        background-color: #fff7e6;
        color: #fa8c16;
        border: 1px solid #ffd591;
    }
</style>
