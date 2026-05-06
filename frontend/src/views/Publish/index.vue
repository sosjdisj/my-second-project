<template>
    <div style="margin: 0 20px 0 20px;">
        <Container @Reset="" @Search="" v-show="toggle">
            <ListInput title="标题：" v-model:filters="singleArticle.title" placeholder="输入文章标题" />
            <ListAselect title="分类：" v-model:filters="singleArticle.category" :options="options1" placeholder="选择分类" />
            <ListAselect title="标签：" v-model:filters="singleArticle.tag" :options="options2" placeholder="选择标签" />
            <ListAselect title="状态：" v-model:filters="singleArticle.status" :options="options3" placeholder="选择状态" />
        </Container>

        <Container>
            <div class="button-group">
                <a-button @click="handUploadImage" v-show="!id">
                    <PictureOutlined />
                    上传封面
                </a-button>
                <a-button @click="handUploadImage" v-show="id">
                    <PictureOutlined />
                    修改封面
                </a-button>
                <div class="cover-preview" v-show="id">
                    <span>当前封面：</span>
                    <img :src="singleArticle.cover" alt="" class="cover-image">
                </div>
                <input type="file" class="fileinput" ref="fileinput" accept="image/*" @change="handleImageSelect">
                <a-button type="primary" @click="handleFormSubmit">发布</a-button>
                <a-button class="danger-yellow" @click="router.back()">
                    <CloseOutlined />
                    关闭
                </a-button>
            </div>
        </Container>
        <MdEditor v-model="singleArticle.content" />
    </div>
</template>

<script lang="ts" setup>
    import { onMounted } from 'vue'
    import { MdEditor } from 'md-editor-v3'
    import 'md-editor-v3/lib/style.css'
    import { PictureOutlined, CloseOutlined } from '@ant-design/icons-vue'
    import Container from '@/components/layout/Container.vue'
    import ListAselect from '@/components/ui/ListAselect.vue'
    import ListInput from '@/components/ui/ListInput.vue'
    import { CACHE_KEYS } from '@/constants/cacheKeys'
    import { usePublishForm } from './usePublishForm'

    const {
        singleArticle, fileinput, id, toggle, router,
        options1, options2, options3,
        handleFormSubmit, handUploadImage, handleImageSelect, loadArticleData
    } = usePublishForm()

    onMounted(async () => {
        if (id.value) {
            await loadArticleData(CACHE_KEYS.FRONTEND_SINGLE_ARTICLE_DATA, '/article')
        }
    })
</script>

<style lang="less" scoped>
    .button-group {
        display: flex;
        align-items: center;
        gap: 15px;

        .danger-yellow {
            background-color: #ff9900;
            border-color: #ff9900;
            color: #fff;

            &:hover,
            &:focus {
                background-color: #ffac33;
                border-color: #ffac33;
                color: #fff;
            }

            &:active {
                background-color: #e68a00;
                border-color: #e68a00;
                color: #fff;
            }
        }

        .fileinput {
            display: none;
        }

        .cover-preview {
            margin: 10px 0;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .cover-image {
            max-width: 100px;
            max-height: 60px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            object-fit: cover;
        }
    }
</style>
