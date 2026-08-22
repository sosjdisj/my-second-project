<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListInput title="用户名：" v-model:filters="filters.username" placeholder="输入用户名" />
            <ListInput title="评论内容：" v-model:filters="filters.content" placeholder="输入评论内容" />
            <ListInput title="文章标题：" v-model:filters="filters.title" placeholder="输入文章标题" />
        </Container>

        <ContentBox @refresh="refreshComment">
            <TableOperations :can-delete="hasSelected" :can-edit="!tableLoading" :can-view="!tableLoading"
                :delete-loading="state.loading" :showAdd="false" :showEdit="false" :show-delete="hasPermission('comment:delete')" @delete="start" @edit=""
                @view="handleView" />
            <a-space>
                <a-button v-permission="'comment:review'" type="primary" :disabled="!hasSelected" :loading="reviewLoading"
                    @click="handleReview('APPROVED')">批量通过</a-button>
                <a-button v-permission="'comment:review'" danger :disabled="!hasSelected" :loading="reviewLoading"
                    @click="handleReview('REJECTED')">批量拒绝</a-button>
            </a-space>
            <ExportButton :loading="exportLoading" @click="openExportModal" />

            <ViewModal :title="title" :text="text" :open="open" @update:open="handleOpen" :name="name" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="commentList" :pagination="paginationInfo">

            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'avatar'">
                    <TableAvatarColumn :src="record.avatar" :alt="record.name || '头像'" />
                </template>

                <template v-if="column.dataIndex === 'title'">
                    <span class="title-span">{{ record.title }}</span>
                </template>

                <template v-if="column.dataIndex === 'content'">
                    <span class="content-span">{{ record.content }}</span>
                </template>

                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id" @view="handleView(record.content, record.username)"
                        @edit="" @delete="onDelete" :showView="hasPermission('comment:view')" :showEdit="false" :showDelete="hasPermission('comment:delete')" />
                </template>

                <template v-if="column.dataIndex === 'reviewStatus'">
                    <a-tag :color="getAuditStatusColor(record.reviewStatus)">{{
                        record.reviewStatus }}</a-tag>
                </template>
            </template>

        </SelectableTable>

        <ExportModal :visible="modalVisible" :loading="exportLoading" :range="exportRange"
            :checked="checkedFields" :columns="exportableColumns" @update:range="exportRange = $event"
            @update:checked="checkedFields = $event" @export="doExport('评论管理')" @close="closeExportModal" />
    </div>
</template>

<script lang="ts" setup>
    import Container from '@/components/layout/Container.vue'
    import ListInput from '@/components/ui/ListInput.vue'
    import ContentBox from '@/components/ui/ContentBox.vue'
    import TableOperations from '@/components/ui/TableOperations.vue'
    import ViewModal from '@/components/ui/ViewModal.vue'
    import SelectableTable from '@/components/ui/SelectableTable.vue'
    import TableActionButtons from '@/components/ui/TableActionButtons.vue'
    import TableAvatarColumn from '@/components/ui/TableAvatarColumn.vue'
    import { useCommentManager } from '@/views/CommentManager/useCommentManager'
    import ExportModal from '@/components/ui/ExportModal.vue'
    import ExportButton from '@/components/ui/ExportButton.vue'
    import { onMounted } from 'vue'

    const { filters, toggle, hasSelected, hasPermission, tableLoading, state,
        title, name, open, text, columns, commentList, onDelete,
        start, handReset, handSearch, refreshComment, handleView,
        handleOpen, onSelectChange, getAuditStatusColor, handleReview, reviewLoading,
        getCommentList, paginationInfo,
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport } = useCommentManager()

    onMounted(async () => {
        await getCommentList()
    })
</script>

<style lang="less" scoped>
    // .text-ellipsis {
    //     display: inline-block;
    //     white-space: nowrap;
    //     overflow: hidden;
    //     text-overflow: ellipsis;
    // }

    // .avatar {
    //     width: 40px;
    //     height: 40px;
    //     display: inline-block;

    //     img {
    //         width: 100%;
    //         height: 100%;
    //         object-fit: cover;
    //         border-radius: 100%;
    //     }
    // }

    // .content-span {
    //     width: 100px;
    //     .text-ellipsis
    // }

    // .title-span {
    //     width: 100px;
    //     .text-ellipsis
    // }
</style>