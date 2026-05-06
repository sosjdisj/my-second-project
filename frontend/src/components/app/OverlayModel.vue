<template>
    <div class="model">
        <div class="model-top">
            <div class="exit" @click="handZoomin">
                <ZoomInOutlined />
            </div>
            <div class="exit" @click="handZoomout">
                <ZoomOutOutlined />
            </div>
            <div class="exit" @click="handRotateleft">
                <UndoOutlined />
            </div>
            <div class="exit" @click="handRotateright">
                <RedoOutlined />
            </div>
            <div class="exit" @click="store.isOverlayModel = !store.isOverlayModel">
                <CloseOutlined />
            </div>
        </div>
        <div class="model-bottom" :style="modelStyle">
            <img :src="viewingImage" alt="">
        </div>
    </div>
</template>

<script lang="ts" setup>
    import { ref, computed } from 'vue'
    import { useCounterStore } from '@/stores/counter'
    import { CloseOutlined, UndoOutlined, RedoOutlined, ZoomInOutlined, ZoomOutOutlined } from '@ant-design/icons-vue';

    const store = useCounterStore()
    const rotateValue = ref('0deg')
    const scaleValue = ref(1)
    const viewingImage=computed(()=>store.clickedImage)
    const modelStyle = computed(() => ({
        '--model-rotate': rotateValue.value,
        '--model-scale': scaleValue.value
    }))

    const handZoomin = () => {
        scaleValue.value = scaleValue.value + 0.2
    }
    const handZoomout = () => {
        if (scaleValue.value > 1) {
            scaleValue.value = scaleValue.value - 0.2
        }
    }
    const handRotateright = () => {
        const current = parseInt(rotateValue.value) || 0
        rotateValue.value = `${current + 90}` + 'deg'
    }
    const handRotateleft = () => {
        const current = parseInt(rotateValue.value) || 0
        rotateValue.value = `${current - 90}` + 'deg'
    }
</script>

<style lang="less" scoped>
    .model {
        --model-rotate: 0deg;
        --model-scale: 1;

        width: 100%;
        height: 100%;
        position: fixed;
        left: 0;
        top: 0;
        background-color: rgba(0, 0, 0, 0.562);
        z-index: 99;

        .model-top {
            width: 100%;
            height: 40px;
            display: flex;
            gap: 10px;
            justify-content: flex-end;
            position: absolute;
            background-color: rgba(50, 49, 49, 0.293);
            z-index: 99;

            .exit {
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: background-color 0.3s ease;

                &:hover {
                    background-color: rgba(66, 66, 66, 0.519);
                }
            }

            .exit .anticon {
                font-size: 20px;
                color: #fff;
            }
        }

        .model-bottom {
            width: 80%;
            height: 100%;
            margin: auto;
            transition: transform 0.3s ease;
            transform: rotate(var(--model-rotate)) scale(var(--model-scale));
            z-index: -1;

            img {
                width: 100%;
                height: 100%;
            }
        }
    }
</style>