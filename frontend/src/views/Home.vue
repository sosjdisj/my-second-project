<template>
  <div class="home-container">
    <div class="header">
      <h1>博客后台管理系统</h1>
      <p class="subtitle">基于Vue3 + TypeScript + Ant Design Vue构建</p>
      <p class="welcome">欢迎使用博客后台管理系统！在这里您可以轻松管理您的博客内容。</p>
    </div>
    
    <div class="features">
      <a-card title="系统概述" style="margin-bottom: 20px;">
        <p>这是一个专为博客设计的后台管理系统，提供了完整的文章管理、用户交互和数据统计功能。</p>
      </a-card>
      
      <a-row :gutter="16">
        <a-col :span="8">
          <a-card title="文章管理" bordered>
            <p>• 文章发布与编辑</p>
            <p>• 分类与标签管理</p>
            <p>• 草稿箱功能</p>
          </a-card>
        </a-col>
        <a-col :span="8">
          <a-card title="用户互动" bordered>
            <p>• 评论管理</p>
            <p>• 留言处理</p>
            <p>• 用户反馈</p>
          </a-card>
        </a-col>
        <a-col :span="8">
          <a-card title="数据分析" bordered>
            <p>• 访问统计</p>
            <p>• 热门文章</p>
            <p>• 用户行为分析</p>
          </a-card>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Card, Row, Col } from 'ant-design-vue';

// 组件注册
const ACard = Card;
const ARow = Row;
const ACol = Col;
</script>

<style scoped lang="less">
.home-container {
  padding: 20px;
  
  .header {
    text-align: center;
    margin-bottom: 30px;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 8px;
    color: white;
    
    h1 {
      font-size: 2.5em;
      margin-bottom: 10px;
      font-weight: 600;
    }
    
    .subtitle {
      font-size: 1.2em;
      opacity: 0.9;
      margin-bottom: 15px;
    }
    
    .welcome {
      font-size: 1.1em;
      opacity: 0.95;
      margin-top: 15px;
      padding: 10px 20px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      display: inline-block;
    }
  }
  
  .features {
    max-width: 1200px;
    margin: 0 auto;
    
    :deep(.ant-card) {
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: box-shadow 0.3s ease;
      
      &:hover {
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
      }
      
      .ant-card-head {
        background: #f8f9fa;
        border-bottom: 1px solid #e9ecef;
        
        .ant-card-head-title {
          font-weight: 600;
          color: #495057;
        }
      }
    }
    
    :deep(.ant-row) {
      margin: 0 -8px;
      
      .ant-col {
        padding: 0 8px;
      }
    }
  }
}
</style>