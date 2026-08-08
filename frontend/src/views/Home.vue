<template>
  <div class="home-container">
    <div class="header">
      <h1>全栈运营中台</h1>
      <p class="subtitle">RBAC 权限引擎 · 向量知识库管控 · 多维数据看板</p>
    </div>

    <div class="features">
      <a-card title="系统概述" style="margin-bottom: 20px;">
        <p>面向内容运营场景的全栈管理系统，集成 JWT 双 Token 鉴权、RBAC 细粒度权限引擎、Markdown 智能切分与向量语义召回，为前台 AI 应用提供高质量知识源支撑。</p>
      </a-card>

      <a-row :gutter="16">
        <a-col :span="8">
          <a-card title="内容与知识库" bordered>
            <p>• 文章发布与 Markdown 切分</p>
            <p>• 向量化写入 Qdrant 语义召回</p>
            <p>• 分类 / 标签 / 草稿管理</p>
          </a-card>
        </a-col>
        <a-col :span="8">
          <a-card title="权限与社区" bordered>
            <p>• RBAC 角色-权限-资源模型</p>
            <p>• 树洞 / 评论 / 留言审核</p>
            <p>• 用户与黑名单管控</p>
          </a-card>
        </a-col>
        <a-col :span="8">
          <a-card title="数据运营" bordered>
            <p>• 多维数据可视化看板</p>
            <p>• 自定义字段 Excel 导出</p>
            <p>• 接口限流与安全防御</p>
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