<template>
    <div class="avatar" v-if="src">
        <img :src="src" :alt="alt">
    </div>
</template>

<script lang="ts" setup>
    interface Props {
        src: string
        alt?: string
    }

    const props = withDefaults(defineProps<Props>(), {
        alt: ''
    })
</script>

<style lang="less" scoped>
    .avatar {
        width: 40px;
        height: 40px;
        display: inline-block;

        img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 100%;
        }
    }
</style>

