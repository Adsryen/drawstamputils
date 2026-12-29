<template>
  <div class="properties-panel">
    <div class="panel-header">
      <div class="panel-title-row">
        <h3>{{ t('common.properties.title') }}</h3>
        <span class="selected-scope">{{ selectedScopeLabel }}</span>
      </div>
      <div class="panel-meta-row">
        <p class="panel-subtitle">规格、外观与位置微调</p>
        <label class="show-all-toggle">
          <input type="checkbox" v-model="showAll" />
          <span>{{ t('common.properties.showAll') }}</span>
        </label>
      </div>
    </div>
    <div class="panel-content">
      <EditorControls
        v-if="drawStampUtils"
        ref="editorControlsRef"
        :drawStampUtils="drawStampUtils"
        :selected-element-type="elementType"
        :selected-element-index="elementIndex"
        :show-all="showAll"
        @updateDrawStamp="handleUpdateDrawStamp"
      />
    </div>
    <div class="inspector-footer">
      <div class="live-status">
        <CircleCheck :size="15" :stroke-width="1.9" />
        <span>参数实时生效 · 画布已同步</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import EditorControls from '../../EditorControls.vue'
import { IDrawStampConfig } from '../../DrawStampTypes'
import { CircleCheck } from 'lucide-vue-next'

const { t } = useI18n()

interface Props {
  drawStampUtils: any
  selectedElement?: string
  elementType?: string
  elementIndex?: number
}

const props = defineProps<Props>()

// 控制是否显示全部设置面板，默认关闭
const showAll = ref(false)

const emit = defineEmits<{
  (e: 'updateDrawStamp', config: IDrawStampConfig, refreshSecurityPattern: boolean, refreshOld: boolean, refreshRoughEdge: boolean): void
}>()

const editorControlsRef = ref<InstanceType<typeof EditorControls> | null>(null)

const handleUpdateDrawStamp = (
  config: IDrawStampConfig,
  refreshSecurityPattern: boolean,
  refreshOld: boolean,
  refreshRoughEdge: boolean
) => {
  emit('updateDrawStamp', config, refreshSecurityPattern, refreshOld, refreshRoughEdge)
}

// 元素类型到设置组名称的映射
const elementTypeToGroupMap: Record<string, 'basic' | 'company' | 'stampType' | 'code' | 'taxNumber' | 'star' | 'innerCircle' | 'images' | 'svg' | 'aging' | 'roughEdge' | 'security' | 'lines'> = {
  'basic': 'basic',
  'company': 'company',
  'stampType': 'stampType',
  'code': 'code',
  'taxNumber': 'taxNumber',
  'star': 'star',
  'circle': 'innerCircle',
  'image': 'images',
  'svg': 'svg',
  'aging': 'aging',
  'roughEdge': 'roughEdge',
  'security': 'security',
  'line': 'lines'
}

const selectedScopeLabel = computed(() => {
  const scopeKeys: Record<string, string> = {
    basic: 'stamp.basic.title',
    company: 'elementList.elements.companyName',
    stampType: 'elementList.elements.stampType',
    code: 'elementList.elements.code',
    taxNumber: 'elementList.elements.taxNumber',
    star: 'elementList.elements.star',
    circle: 'elementList.elements.innerCircle',
    image: 'elementList.elements.image',
    svg: 'elementList.tabs.figure',
    aging: 'elementList.elements.agingEffect',
    roughEdge: 'elementList.elements.roughEdge',
    security: 'elementList.elements.securityPattern',
    line: 'elementList.elements.horizontalLine'
  }
  const key = scopeKeys[props.elementType || 'basic']
  return key ? t(key) : t('common.properties.title')
})

// 元素类型变化时，EditorControls 会根据 selectedElementType 自动显示/隐藏对应的 control-group
// 这里不需要额外的处理逻辑

// 暴露方法供父组件调用
defineExpose({
  restoreDrawConfigs: () => {
    editorControlsRef.value?.restoreDrawConfigs()
  },
  scrollToCompanyText: (index: number) => {
    editorControlsRef.value?.scrollToCompanyText(index)
  },
  scrollToCode: () => {
    editorControlsRef.value?.scrollToCode()
  },
  scrollToStampType: (index: number) => {
    editorControlsRef.value?.scrollToStampType(index)
  },
  scrollToTaxNumber: () => {
    editorControlsRef.value?.scrollToTaxNumber()
  }
})
</script>

<style scoped>
.properties-panel {
  width: 344px;
  flex-shrink: 0;
  background: #fbfaf7;
  border-left: 1px solid #e5dfd4;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: #1d2025;
  font-family: "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
}

.panel-header {
  padding: 16px 18px 12px;
  border-bottom: 1px solid #e5dfd4;
  background: transparent;
  flex-shrink: 0;
}

.panel-title-row,
.panel-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #1d2025;
  letter-spacing: 0.01em;
}

.selected-scope {
  padding: 3px 9px;
  border-radius: 999px;
  background: #f7e8e3;
  color: #8f2b1f;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
}

.panel-meta-row {
  margin-top: 4px;
}

.panel-subtitle {
  margin: 0;
  font-size: 11px;
  color: #8b9098;
}

.show-all-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10.5px;
  color: #8b9098;
  cursor: pointer;
  user-select: none;
}

.show-all-toggle input[type="checkbox"] {
  cursor: pointer;
  accent-color: #b53b2b;
}

.show-all-toggle span {
  cursor: pointer;
}

.panel-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  background: transparent;
  scrollbar-width: thin;
  scrollbar-color: #d8d1c6 transparent;
}

.panel-content::-webkit-scrollbar {
  width: 6px;
}

.panel-content::-webkit-scrollbar-thumb {
  background: #d8d1c6;
  border-radius: 999px;
}

.inspector-footer {
  flex-shrink: 0;
  padding: 12px 18px 14px;
  background: #fbfaf7;
}

.live-status {
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 9px;
  background: #e7f2ec;
  color: #2f7d5b;
  font-size: 11px;
  font-weight: 500;
}
</style>
