<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListInput title="权限名：" v-model:filters="filters.permissionName" placeholder="输入权限名" />
            <ListInput title="权限编码：" v-model:filters="filters.permissionCode" placeholder="输入权限编码" />
            <ListInput title="所属模块：" v-model:filters="filters.moduleName" placeholder="输入所属模块" />
            <ListAselect title="权限状态：" v-model:filters="filters.permissionStatus" :options="options"
                placeholder="选择权限状态" />
        </Container>

        <ContentBox @refresh="refreshPermisson">
            <TableOperations :can-delete="hasSelected" :can-edit="!tableLoading" :can-view="!tableLoading"
                :show-add="hasPermission('permission:create')" :show-edit="hasPermission('permission:update')" :show-delete="hasPermission('permission:delete')"
                :delete-loading="state.loading" @add="handleModalOpen(true)" @delete="start"
                @edit="openEditModalAndLoadData" @view="handleView" />
            <ExportButton :loading="exportLoading" @click="openExportModal" />

            <ViewModal :title="title" :text="text" :open="open" @update:open="handleOpen" :name="name" />

            <CommonAddModal @update:open="handleModalOpen" @add:data="handleAdd" @update:data="updateForm"
                :formControls="formControls" :open="modalOpen" :editData="editData[0]" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="permissonList" :checkStrictly="false" :pagination="paginationInfo">

            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'permissionStatus'">
                    <span class="status-tag" :class="getStatusClass(record.permissionStatus)">
                        {{ record.permissionStatus }}
                    </span>
                </template>

                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id" @view="handleView('', record.permissionName)"
                        @edit="openEditModalAndLoadData(record._id)" @delete="onDelete"
                        :showView="hasPermission('permission:view')" :showEdit="hasPermission('permission:update')" :showDelete="hasPermission('permission:delete')" />
                </template>
            </template>

        </SelectableTable>

        <ExportModal :visible="modalVisible" :loading="exportLoading" :range="exportRange"
            :checked="checkedFields" :columns="exportableColumns" @update:range="exportRange = $event"
            @update:checked="checkedFields = $event" @export="doExport('权限管理')" @close="closeExportModal" />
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
    import CommonAddModal from '@/components/business/CommonAddModal.vue'
    import ExportModal from '@/components/ui/ExportModal.vue'
    import ExportButton from '@/components/ui/ExportButton.vue'
    import { usePermissionManager } from '@/views/PermissionManager/usePermissionManager'
    import { onMounted } from 'vue'

    const { filters, permissonList, toggle, tableLoading, state, hasSelected, hasPermission, start,
        open, name, title, text, columns, options, formControls, modalOpen, editData,
        handleView, handSearch, handReset, refreshPermisson, handleOpen, onSelectChange,
        onDelete, getStatusClass, getPermissonList, handleModalOpen, handleAdd, updateForm, openEditModalAndLoadData, paginationInfo,
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = usePermissionManager()

    onMounted(async () => {
        await getPermissonList()
    })
</script>

<style lang="less" scoped>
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