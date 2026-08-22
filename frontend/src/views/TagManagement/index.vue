<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListAselect title="标签名：" v-model:filters="filters.name" :options="tagOptions" placeholder="选择标签名" />
            <ListInput title="标签描述：" v-model:filters="filters.desc" placeholder="输入标签描述" />
            <ListAselect title="是否通过：" v-model:filters="filters.status" :options="options" placeholder="是否通过" />
        </Container>

        <ContentBox @refresh="refreshTags">
            <TableOperations :can-delete="hasSelected" :can-edit="!tableLoading" :can-view="!tableLoading"
                :show-add="hasPermission('tag:create')" :show-edit="hasPermission('tag:update')" :show-delete="hasPermission('tag:delete')"
                :delete-loading="state.loading" @add="handleModalOpen(true)" @delete="start"
                @edit="openEditModalAndLoadData" @view="handleView()" />
            <ExportButton :loading="exportLoading" @click="openExportModal" />

            <ViewModal :title="title" :text="text" :open="open" @update:open="handleOpen" :name="name" />

            <CommonAddModal @update:open="handleModalOpen" @add:data="handleAdd" @update:data="updateForm"
                :formControls="formControls" :open="modalOpen" :editData="editData" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="tagsList" :pagination="paginationInfo">
            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id" @view="handleView(record.desc, record.name)"
                        @edit="openEditModalAndLoadData(record._id)" @delete="onDelete"
                        :showView="hasPermission('tag:view')" :showEdit="hasPermission('tag:update')" :showDelete="hasPermission('tag:delete')" />
                </template>

                <template v-if="column.dataIndex === 'status'">
                    <TableSwitchCell v-model:checked="record.
                        status" @change="(val: boolean) => handSwitch(record._id, val)" />
                </template>

            </template>
        </SelectableTable>

        <ExportModal :visible="modalVisible" :loading="exportLoading" :range="exportRange"
            :checked="checkedFields" :columns="exportableColumns" @update:range="exportRange = $event"
            @update:checked="checkedFields = $event" @export="doExport('标签管理')" @close="closeExportModal" />
    </div>
</template>

<script lang="ts" setup>
    import Container from '@/components/layout/Container.vue'
    import ListInput from '@/components/ui/ListInput.vue';
    import SelectableTable from '@/components/ui/SelectableTable.vue'
    import ContentBox from '@/components/ui/ContentBox.vue'
    import TableOperations from '@/components/ui/TableOperations.vue'
    import { useTagManagement } from '@/views/TagManagement/useTagManagement'
    import TableActionButtons from '@/components/ui/TableActionButtons.vue'
    import { onMounted } from 'vue';
    import ViewModal from '@/components/ui/ViewModal.vue';
    import TableSwitchCell from '@/components/ui/TableSwitchCell.vue'
    import CommonAddModal from '@/components/business/CommonAddModal.vue'
    import ListAselect from '@/components/ui/ListAselect.vue'
    import ExportModal from '@/components/ui/ExportModal.vue'
    import ExportButton from '@/components/ui/ExportButton.vue'

    const { filters, state, tagsList, hasSelected, hasPermission, tableLoading, toggle, options, tagOptions,
        columns, text, open, title, name, formControls, modalOpen, editData, handSearch, handReset, onSelectChange,
        handSwitch, openEditModalAndLoadData, updateForm,
        refreshTags, start, getTagList, onDelete, handleOpen, handleView, handleModalOpen, handleAdd, paginationInfo,
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useTagManagement()

    onMounted(async () => {
        await getTagList()
    })
</script>

<style lang="less" scoped>
</style>