{{- define "portfolio-lab.name" -}}
{{- .Chart.Name | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "portfolio-lab.fullname" -}}
{{- .Release.Name | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "portfolio-lab.labels" -}}
app.kubernetes.io/name: {{ include "portfolio-lab.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end -}}

{{- define "portfolio-lab.selectorLabels" -}}
app.kubernetes.io/name: {{ include "portfolio-lab.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}
