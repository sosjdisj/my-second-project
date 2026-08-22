<template>
    <div style="margin: 0 20px;">
        <Container hide-search @reset="handleReset">
            <ListInput title="歌曲名：" v-model:filters="songForm.name" placeholder="输入歌曲名称" />
            <ListInput title="歌手：" v-model:filters="songForm.singer" placeholder="输入歌手名" />
            <ListInput title="时长：" v-model:filters="songForm.duration" placeholder="如 03:45" />
            <ListAselect title="标签：" v-model:filters="songForm.song_tags" :options="tagOptions" placeholder="选择歌曲标签" />
            <ListInput title="歌单ID：" v-model:filters="songForm.playlist_id" placeholder="关联歌单ID（可选）" />
        </Container>

        <Container hide-search hide-reset>
            <div class="upload-row">
                <div class="upload-item">
                    <label class="upload-label">封面图片</label>
                    <FileUploadBox
                        accept="image/*"
                        placeholder="点击上传封面"
                        :size="120"
                        v-model:preview="coverPreview"
                        v-model:file-name="coverFileName"
                        @select="onCoverSelect"
                        @remove="onCoverRemove"
                    />
                    <span class="upload-hint">支持 jpg/png/webp/gif</span>
                </div>

                <div class="upload-item">
                    <label class="upload-label">歌词文件</label>
                    <FileUploadBox
                        accept=".lrc"
                        placeholder="点击上传歌词"
                        :size="120"
                        v-model:file-name="lrcFileName"
                        @select="onLrcSelect"
                        @remove="onLrcRemove"
                    />
                    <span class="upload-hint">仅支持 .lrc 格式</span>
                </div>
            </div>
        </Container>

        <Container hide-search hide-reset>
            <div class="button-row">
                <a-button v-permission="'song:create'" type="primary" :loading="submitting" @click="handleSubmit">新增歌曲</a-button>
            </div>
        </Container>
    </div>
</template>

<script lang="ts" setup>
    import Container from '@/components/layout/Container.vue'
    import ListInput from '@/components/ui/ListInput.vue'
    import ListAselect from '@/components/ui/ListAselect.vue'
    import FileUploadBox from '@/components/ui/FileUploadBox.vue'
    import { useSongForm } from './useSongForm'

    const {
        songForm,tagOptions,
        hasPermission,
        coverPreview, coverFileName, onCoverSelect, onCoverRemove,
        lrcFileName, onLrcSelect, onLrcRemove,
        submitting, handleReset, handleSubmit,
    } = useSongForm()
</script>

<style lang="less" scoped>
    .upload-row {
        display: flex;
        gap: 48px;
        margin: 16px 0;
    }

    .upload-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;

        .upload-label {
            font-weight: 500;
            color: rgba(0, 0, 0, 0.85);
            font-size: 14px;
        }

        .upload-hint {
            font-size: 12px;
            color: rgba(0, 0, 0, 0.45);
        }
    }

    .button-row {
        display: flex;
        justify-content: center;
        margin: 16px 0;
    }
</style>
