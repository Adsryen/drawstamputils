<template>
  <div class="control-group">
    <div class="group-header" @click="toggleExpanded">
      <h3>
        {{ t('stamp.roughEdge.title') }}
        <span class="expand-icon" :class="{ expanded }">▼</span>
      </h3>
    </div>
    <div class="group-content" v-show="expanded">
      <!-- 文本/选择类设置 -->
      <div class="settings-section">
        <label class="checkbox-label">
          <input
            type="checkbox"
            :checked="config.roughEdge.drawRoughEdge"
            @change="updateRoughEdge('drawRoughEdge', ($event.target as HTMLInputElement).checked)"
          />
          {{ t('stamp.roughEdge.enable') }}
        </label>
        <button v-if="config.roughEdge.drawRoughEdge" @click="refreshRoughEdge" class="refresh-button">
          {{ t('stamp.roughEdge.refresh') }}
        </button>
        <p class="effect-hint">{{ t('stamp.roughEdge.randomHint') }}</p>
      </div>

      <!-- 拖动条类设置 -->
      <div v-if="config.roughEdge.drawRoughEdge" class="range-section">
        <div class="range-item">
          <div class="range-header">
            <span class="range-label-text">{{ t('stamp.roughEdge.width') }}</span>
            <span class="range-value-display">[ {{ draft.roughEdgeWidth.toFixed(2) }} ]</span>
          </div>
          <div class="range-container">
            <button type="button" class="range-btn" @click.stop="adjustWidth(-0.01)">◀</button>
            <input
              type="range"
              :value="draft.roughEdgeWidth"
              min="0.05"
              max="0.5"
              step="0.01"
              @input="updateDraft('roughEdgeWidth', $event)"
              @change="commitRoughEdge('roughEdgeWidth', $event)"
            />
            <button type="button" class="range-btn" @click.stop="adjustWidth(0.01)">▶</button>
          </div>
        </div>
        <div class="range-item">
          <div class="range-header">
            <span class="range-label-text">{{ t('stamp.roughEdge.height') }}</span>
            <span class="range-value-display">[ {{ draft.roughEdgeHeight.toFixed(1) }} ]</span>
          </div>
          <div class="range-container">
            <button type="button" class="range-btn" @click.stop="adjustHeight(-0.1)">◀</button>
            <input
              type="range"
              :value="draft.roughEdgeHeight"
              min="0.1"
              max="5"
              step="0.1"
              @input="updateDraft('roughEdgeHeight', $event)"
              @change="commitRoughEdge('roughEdgeHeight', $event)"
            />
            <button type="button" class="range-btn" @click.stop="adjustHeight(0.1)">▶</button>
          </div>
        </div>
        <div class="range-item">
          <div class="range-header">
            <span class="range-label-text">{{ t('stamp.roughEdge.probability') }}</span>
            <span class="range-value-display">[ {{ draft.roughEdgeProbability.toFixed(2) }} ]</span>
          </div>
          <div class="range-container">
            <button type="button" class="range-btn" @click.stop="adjustProbability(-0.01)">◀</button>
            <input
              type="range"
              :value="draft.roughEdgeProbability"
              min="0"
              max="1"
              step="0.01"
              @input="updateDraft('roughEdgeProbability', $event)"
              @change="commitRoughEdge('roughEdgeProbability', $event)"
            />
            <button type="button" class="range-btn" @click.stop="adjustProbability(0.01)">▶</button>
          </div>
        </div>
        <div class="range-item">
          <div class="range-header">
            <span class="range-label-text">{{ t('stamp.roughEdge.shift') }}</span>
            <span class="range-value-display">[ {{ draft.roughEdgeShift.toFixed(2) }} ]</span>
          </div>
          <div class="range-container">
            <button type="button" class="range-btn" @click.stop="adjustShift(-0.01)">◀</button>
            <input
              type="range"
              :value="draft.roughEdgeShift"
              min="-10"
              max="10"
              step="0.01"
              @input="updateDraft('roughEdgeShift', $event)"
              @change="commitRoughEdge('roughEdgeShift', $event)"
            />
            <button type="button" class="range-btn" @click.stop="adjustShift(0.01)">▶</button>
          </div>
        </div>
        <div class="range-item">
          <div class="range-header">
            <span class="range-label-text">{{ t('stamp.roughEdge.points') }}</span>
            <span class="range-value-display">[ {{ draft.roughEdgePoints }} ]</span>
          </div>
          <div class="range-container">
            <button type="button" class="range-btn" @click.stop="adjustPoints(-10)">◀</button>
            <input
              type="range"
              :value="draft.roughEdgePoints"
              min="100"
              max="1000"
              step="10"
              @input="updateDraft('roughEdgePoints', $event)"
              @change="commitRoughEdge('roughEdgePoints', $event)"
            />
            <button type="button" class="range-btn" @click.stop="adjustPoints(10)">▶</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { IDrawStampConfig, IRoughEdge } from '../../../DrawStampTypes'

const { t } = useI18n()

const props = defineProps<{
  expanded: boolean
  config: IDrawStampConfig
}>()

const emit = defineEmits<{
  (e: 'update:expanded', value: boolean): void
  (e: 'update-config', updater: (config: IDrawStampConfig) => void): void
  (e: 'refresh-rough-edge'): void
}>()

const draft = reactive({
  roughEdgeWidth: props.config.roughEdge.roughEdgeWidth,
  roughEdgeHeight: props.config.roughEdge.roughEdgeHeight,
  roughEdgeProbability: props.config.roughEdge.roughEdgeProbability,
  roughEdgeShift: props.config.roughEdge.roughEdgeShift,
  roughEdgePoints: props.config.roughEdge.roughEdgePoints
})

watch(
  () => [
    props.config.roughEdge.roughEdgeWidth,
    props.config.roughEdge.roughEdgeHeight,
    props.config.roughEdge.roughEdgeProbability,
    props.config.roughEdge.roughEdgeShift,
    props.config.roughEdge.roughEdgePoints
  ],
  ([roughEdgeWidth, roughEdgeHeight, roughEdgeProbability, roughEdgeShift, roughEdgePoints]) => {
    Object.assign(draft, {
      roughEdgeWidth,
      roughEdgeHeight,
      roughEdgeProbability,
      roughEdgeShift,
      roughEdgePoints
    })
  }
)

const toggleExpanded = () => {
  emit('update:expanded', !props.expanded)
}

const updateRoughEdge = <K extends keyof IRoughEdge>(
  key: K,
  value: IRoughEdge[K]
) => {
  emit('update-config', (config) => {
    config.roughEdge[key] = value
  })
}

const updateDraft = (key: keyof typeof draft, event: Event) => {
  draft[key] = Number((event.target as HTMLInputElement).value)
}

const commitRoughEdge = (key: keyof typeof draft, event: Event) => {
  const value = Number((event.target as HTMLInputElement).value)
  draft[key] = value
  emit('update-config', (config) => {
    config.roughEdge[key] = value
  })
}

const refreshRoughEdge = () => {
  emit('refresh-rough-edge')
}

const adjustWidth = (delta: number) => {
  emit('update-config', (config) => {
    const newValue = Math.max(0.05, Math.min(0.5, config.roughEdge.roughEdgeWidth + delta))
    draft.roughEdgeWidth = newValue
    config.roughEdge.roughEdgeWidth = newValue
  })
}

const adjustHeight = (delta: number) => {
  emit('update-config', (config) => {
    const newValue = Math.max(0.1, Math.min(5, config.roughEdge.roughEdgeHeight + delta))
    draft.roughEdgeHeight = newValue
    config.roughEdge.roughEdgeHeight = newValue
  })
}

const adjustProbability = (delta: number) => {
  emit('update-config', (config) => {
    const newValue = Math.max(0, Math.min(1, config.roughEdge.roughEdgeProbability + delta))
    draft.roughEdgeProbability = newValue
    config.roughEdge.roughEdgeProbability = newValue
  })
}

const adjustShift = (delta: number) => {
  emit('update-config', (config) => {
    const newValue = Math.max(-10, Math.min(10, config.roughEdge.roughEdgeShift + delta))
    draft.roughEdgeShift = newValue
    config.roughEdge.roughEdgeShift = newValue
  })
}

const adjustPoints = (delta: number) => {
  emit('update-config', (config) => {
    const newValue = Math.max(100, Math.min(1000, config.roughEdge.roughEdgePoints + delta))
    draft.roughEdgePoints = newValue
    config.roughEdge.roughEdgePoints = newValue
  })
}
</script>

<style scoped>
.group-content {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 文本/选择类设置区域 */
.settings-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checkbox-label {
  flex-direction: row !important;
  align-items: center;
  cursor: pointer;
  gap: 6px;
}

.checkbox-label input[type='checkbox'] {
  margin: 0;
  cursor: pointer;
}

.refresh-button {
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background-color: #fff;
  color: #374151;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  align-self: flex-start;
}

.refresh-button:hover {
  background-color: #f3f4f6;
  border-color: #3b82f6;
  color: #3b82f6;
}

.effect-hint {
  margin: 0;
  color: #8b9098;
  font-size: 10.5px;
  line-height: 1.55;
  text-align: left;
}

/* 拖动条类设置区域 */
.range-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}

/* 拖动条项样式 */
.range-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.range-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2px;
}

.range-label-text {
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}

.range-value-display {
  font-size: 12px;
  color: #6b7280;
  font-family: 'Courier New', monospace;
  font-weight: 500;
}

.range-container {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
}

.range-btn {
  width: 22px;
  height: 22px;
  padding: 0;
  border: 1px solid #d1d5db;
  border-radius: 3px;
  background-color: #f9fafb;
  color: #6b7280;
  font-size: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
  line-height: 1;
}

.range-btn:hover {
  background-color: #f3f4f6;
  border-color: #9ca3af;
  color: #374151;
}

.range-btn:active {
  background-color: #e5e7eb;
}

.range-container input[type="range"] {
  flex: 1;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: #e5e7eb;
  border-radius: 3px;
  outline: none;
}

.range-container input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  background: #3b82f6;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s ease;
}

.range-container input[type="range"]::-webkit-slider-thumb:hover {
  background: #2563eb;
}

.range-container input[type="range"]::-moz-range-thumb {
  width: 14px;
  height: 14px;
  background: #3b82f6;
  border-radius: 50%;
  cursor: pointer;
  border: none;
  transition: background 0.2s ease;
}

.range-container input[type="range"]::-moz-range-thumb:hover {
  background: #2563eb;
}
</style>
