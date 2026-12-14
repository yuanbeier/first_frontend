<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { storeToRefs } from 'pinia'
import { onMounted, reactive, ref } from 'vue'
import { useNotesStore } from '../stores/notes'
import type { Note, NoteInput } from '../types/note'

const store = useNotesStore()
const { items, loading, error } = storeToRefs(store)

const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)
const formError = ref('')
const formRef = ref<FormInstance>()
const form = reactive<NoteInput>({ title: '', content: '' })

const rules: FormRules<NoteInput> = {
  title: [
    {
      validator: (_rule, value: string, callback) => {
        if (!value || !value.trim()) {
          callback(new Error('标题不能为空'))
          return
        }
        if (value.trim().length > 100) {
          callback(new Error('标题不能超过 100 字符'))
          return
        }
        callback()
      },
      trigger: 'blur',
    },
  ],
  content: [{ max: 5000, message: '正文不能超过 5000 字符', trigger: 'blur' }],
}

function openCreate() {
  editingId.value = null
  form.title = ''
  form.content = ''
  formError.value = ''
  dialogVisible.value = true
}

function openEdit(row: Note) {
  editingId.value = row.id
  form.title = row.title
  form.content = row.content
  formError.value = ''
  dialogVisible.value = true
}

async function submit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  formError.value = ''
  try {
    const payload = { title: form.title.trim(), content: form.content }
    if (editingId.value === null) {
      await store.addNote(payload)
    } else {
      await store.editNote(editingId.value, payload)
    }
    dialogVisible.value = false
  } catch (e) {
    formError.value = e instanceof Error ? e.message : '保存失败'
  } finally {
    saving.value = false
  }
}

async function handleDelete(row: Note) {
  try {
    await ElMessageBox.confirm(`确定删除「${row.title}」吗？`, '删除笔记', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }

  try {
    await store.removeNote(row.id)
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败')
  }
}

onMounted(() => {
  store.fetchNotes()
})
</script>

<template>
  <section class="notes">
    <div class="notes-toolbar">
      <h1>笔记</h1>
      <el-button type="primary" data-test="create-note" @click="openCreate">新建笔记</el-button>
    </div>

    <el-alert v-if="error" :title="error" type="error" show-icon :closable="false" />

    <el-table v-loading="loading" :data="items" border>
      <el-table-column prop="title" label="标题" min-width="160" />
      <el-table-column prop="content" label="正文" min-width="240" show-overflow-tooltip />
      <el-table-column prop="updatedAt" label="更新时间" width="200" />
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="editingId === null ? '新建笔记' : '编辑笔记'"
      width="520px"
      destroy-on-close
    >
      <el-alert
        v-if="formError"
        :title="formError"
        type="error"
        show-icon
        :closable="false"
        class="form-error"
      />
      <el-form ref="formRef" :model="form" :rules="rules" label-width="72px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" data-test="note-title" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="正文" prop="content">
          <el-input
            v-model="form.content"
            data-test="note-content"
            type="textarea"
            :rows="6"
            maxlength="5000"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" data-test="save-note" :loading="saving" @click="submit">
          保存
        </el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.notes-toolbar h1 {
  margin: 0;
  font-size: 22px;
}

.form-error {
  margin-bottom: 16px;
}
</style>
