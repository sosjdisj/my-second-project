<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListAselect title="分类名：" v-model:filters="filters.name" :options="categoryOptions" placeholder="选择分类名" />
            <ListInput title="分类描述：" v-model:filters="filters.desc" placeholder="输入分类描述" />
            <ListAselect title="是否通过：" v-model:filters="filters.status" :options="options" placeholder="是否通过" />
        </Container>

        <ContentBox @refresh="refreshCategorys">
            <TableOperations :can-delete="hasSelected" :can-edit="!tableLoading" :can-view="!tableLoading"
                :show-add="hasPermission('category:create')" :show-edit="hasPermission('category:update')" :show-delete="hasPermission('category:delete')"
                :delete-loading="state.loading" @add="handleModalOpen(true)" @delete="start"
                @edit="openEditModalAndLoadData" @view="handleView" />
            <ExportButton :loading="exportLoading" @click="openExportModal" />

            <ViewModal :title="title" :text="text" :open="open" @update:open="handleOpen" :name="name" />

            <CommonAddModal @update:open="handleModalOpen" @add:data="handleAdd" @update:data="updateForm"
                :formControls="formControls" :open="modalOpen" :editData="editData" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="categoryList" :pagination="paginationInfo">

            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id" @view="handleView(record.desc, record.name)"
                        @edit="openEditModalAndLoadData(record._id)" @delete="onDelete"
                        :showView="hasPermission('category:view')" :showEdit="hasPermission('category:update')" :showDelete="hasPermission('category:delete')" />
                </template>

                <template v-if="column.dataIndex === 'status'">
                    <TableSwitchCell v-model:checked="record.status"
                        @change="(val: boolean) => handSwitch(record._id, val)" />
                </template>
            </template>

        </SelectableTable>

        <ExportModal :visible="modalVisible" :loading="exportLoading" :range="exportRange"
            :checked="checkedFields" :columns="exportableColumns" @update:range="exportRange = $event"
            @update:checked="checkedFields = $event" @export="doExport('分类管理')" @close="closeExportModal" />
    </div>
</template>

<script lang="ts" setup>
    import Container from '@/components/layout/Container.vue'
    import ListInput from '@/components/ui/ListInput.vue';
    import SelectableTable from '@/components/ui/SelectableTable.vue'
    import ContentBox from '@/components/ui/ContentBox.vue'
    import TableOperations from '@/components/ui/TableOperations.vue'
    import { useCategoryManagement } from '@/views/CategoryManagement/useCategoryManagement'
    import TableActionButtons from '@/components/ui/TableActionButtons.vue'
    import ViewModal from '@/components/ui/ViewModal.vue';
    import CommonAddModal from '@/components/business/CommonAddModal.vue'
    import TableSwitchCell from '@/components/ui/TableSwitchCell.vue'
    import ListAselect from '@/components/ui/ListAselect.vue'
    import ExportModal from '@/components/ui/ExportModal.vue'
    import ExportButton from '@/components/ui/ExportButton.vue'
    import { onMounted } from 'vue';

    const { filters, state, categoryList, hasSelected, hasPermission, tableLoading, toggle,
        title, name, open, text, formControls, modalOpen, options, categoryOptions, editData,
        columns, handSearch, handReset, onSelectChange, refreshCategorys, handleModalOpen,
        handleAdd, openEditModalAndLoadData,updateForm,
        start, getCategoryList, onDelete, handleOpen, handleView, handSwitch, paginationInfo,
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport } = useCategoryManagement()

    onMounted(async () => {
        await getCategoryList()
    })
</script>

<style lang="less">
</style>