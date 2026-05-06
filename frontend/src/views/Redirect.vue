<template>

</template>

<script lang="ts" setup>
    import { onMounted } from 'vue';
    import { useRouter, useRoute } from 'vue-router';

    const router = useRouter();
    const route = useRoute();

    onMounted(() => {
        // 1. 获取要重定向回去的原始路径
        // 通常通过查询参数传递，例如：/redirect?redirect=/message
        const redirectPath = route.query.redirect;

        // 2. 进行路径验证（安全考虑）
        const isValidPath = redirectPath && typeof redirectPath === 'string';

        if (isValidPath) {
            // 使用 replace 而不是 push，避免在历史记录中留下 /redirect 记录
            router.replace(redirectPath);
        } else {
            // 如果没有有效的重定向路径，跳转到首页或404
            router.replace('/');
        }
    })
</script>