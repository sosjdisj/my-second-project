<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListInput title="标题：" v-model:filters="filters.title" placeholder="输入文章标题" />
            <ListAselect title="分类：" v-model:filters="filters.category" :options="options1" placeholder="选择分类" />
            <ListAselect title="标签：" v-model:filters="filters.tag" :options="options2" placeholder="选择分类" />
            <ListAselect title="状态：" v-model:filters="filters.status" :options="options3" placeholder="选择状态" />
        </Container>

        <ContentBox @refresh="refreshData">
            <TableOperations :can-delete="hasSelected" :can-edit="!tableLoading" :can-view="!tableLoading"
                :show-add="hasPermission('article:create')" :show-edit="hasPermission('article:update')" :show-delete="hasPermission('article:delete')"
                :delete-loading="state.loading" @add="router.push('/publish')" @delete="start"
                @edit="handleEditJump(state.selectedRowKeys[0])" @view="" />
            <ExportButton :loading="exportLoading" @click="openExportModal" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" @onPageChange="handlePageChange" :columns="columns" :data="articleData" :pagination="paginationInfo">
            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'cover'">
                    <div class="cover-container">
                        <img :src="record.cover" alt="" class="cover-img">
                        <div class="acitv" @click="handShowmodal(record.cover)">
                            <p>
                                <EyeOutlined />
                                预览
                            </p>
                        </div>
                    </div>
                </template>

                <template v-if="column.dataIndex === 'category'">
                    <div class="category-tag">{{ record.category }}</div>
                </template>

                <template v-if="column.dataIndex === 'tag'">
                    <div class="tag-item">{{ record.tag }}</div>
                </template>

                <template v-if="column.dataIndex === 'status'">
                    <a-select v-model:value="record.status" show-search :options="options3"
                        @change="handleChange(record._id, record.status, ARTICLES_BATCH)">
                    </a-select>
                </template>

                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id" @edit="handleEditJump(record._id)"
                        @delete="onDelete" :showEdit="hasPermission('article:update')" :showDelete="hasPermission('article:delete')" />
                </template>
            </template>
        </SelectableTable>

        <ExportModal :visible="modalVisible" :loading="exportLoading" :range="exportRange"
            :checked="checkedFields" :columns="exportableColumns" @update:range="exportRange = $event"
            @update:checked="checkedFields = $event" @export="doExport('文章列表')" @close="closeExportModal" />
    </div>
</template>

<script lang="ts" setup>
    import { onMounted } from 'vue'
    import { EyeOutlined } from '@ant-design/icons-vue'
    import ExportButton from '@/components/ui/ExportButton.vue'
    import Container from '@/components/layout/Container.vue'
    import ContentBox from '@/components/ui/ContentBox.vue'
    import ListAselect from '@/components/ui/ListAselect.vue'
    import ListInput from '@/components/ui/ListInput.vue'
    import SelectableTable from '@/components/ui/SelectableTable.vue'
    import TableOperations from '@/components/ui/TableOperations.vue'
    import TableActionButtons from '@/components/ui/TableActionButtons.vue'
    import ExportModal from '@/components/ui/ExportModal.vue'
    import { useArticleList } from './useArticleList'

    const {
        articleData, state, hasSelected, hasPermission, tableLoading, toggle, router,
        filters, options1, options2, options3, columns, ARTICLES_BATCH,
        start, onSelectChange, onDelete, handleChange,
        handSearch, handReset, refreshData, loadAndUpdateArticleData, handShowmodal,
        handleEditJump, handlePageChange, paginationInfo,
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useArticleList()

    onMounted(async () => {
        await loadAndUpdateArticleData()
    })
</script>

<style lang="less" scoped>
    .success-btn {
        background-color: #00b96b;
        border: 1px solid #00b96b;
        color: #fff;
        padding: 4px 15px;
        border-radius: 4px;
    }

    .Aspin {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 10;
    }

    .Atable {
        margin: 0 15px 0 15px;
    }

    .cover-container {
        position: relative;
        display: inline-block;
        width: 60px;
        height: 60px;
        transition: transform 0.3s ease;

        &:hover {
            transform: scale(1.1);
        }

        &:hover .acitv {
            opacity: 1;
        }
    }

    .cover-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        transition: box-shadow 0.3s ease;

        .cover-container:hover & {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
    }

    .acitv {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.5);
        color: white;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 8px;
        opacity: 0;
        transition: opacity 0.3s ease;
        z-index: 2;
        box-sizing: border-box;
        cursor: pointer;

        p {
            margin: 0;
            font-size: 12px;
        }
    }

    .type-tag {
        display: inline-block;
        padding: 4px 12px;
        background-color: #1890ff;
        color: #fff;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 500;
        white-space: nowrap;
    }

    .category-tag {
        display: inline-block;
        padding: 4px 12px;
        background: linear-gradient(135deg, #b37feb 0%, #9254de 100%);
        color: #fff;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
        white-space: nowrap;
    }

    .tag-item {
        display: inline-block;
        padding: 2px 8px;
        background-color: #f5f5f5;
        color: #595959;
        border: 1px solid #d9d9d9;
        border-radius: 2px;
        font-size: 12px;
        margin: 2px;
        white-space: nowrap;
    }
</style>
