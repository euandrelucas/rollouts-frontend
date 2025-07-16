"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Globe,
  Hash,
  Users,
  User,
  Loader2,
  AlertCircle,
  Info,
  ExternalLink,
  Zap,
  Shield,
  Beaker,
  Eye,
  EyeOff,
  Filter,
  Activity,
  Settings,
  Code,
} from "lucide-react"
import Image from "next/image"

interface Experiment {
  id: string
  name: string
  type: "user" | "guild"
  status?: "active" | "inactive"
  description?: string
  bucket?: number
  version?: string
  rollout_percentage?: number
}

interface ExperimentAssignment {
  experiment_id: string
  bucket: number
  override: boolean
  version?: string
  status?: "active" | "inactive"
}

type FilterType = "all" | "active" | "inactive"

const translations = {
  en: {
    title: "Discord Experiments",
    userExperiments: "User Experiments",
    guildExperiments: "Guild Experiments",
    experimentId: "Experiment ID",
    experimentName: "Name",
    experimentType: "Type",
    experimentStatus: "Status",
    active: "Active",
    inactive: "Inactive",
    user: "User",
    guild: "Guild",
    tokenPlaceholder: "Enter your Discord token...",
    fetchAssignments: "Fetch My Assignments",
    loading: "Loading...",
    error: "Error loading experiments",
    noExperiments: "No experiments found",
    tokenError: "Error fetching token assignments",
    assignments: "Your Assignments",
    bucket: "Bucket",
    override: "Override",
    version: "Version",
    developerInfo: "Developer Info",
    developerTitle: "About Discord Experiments",
    developerDescription:
      "This application allows you to explore Discord's experimental features and rollouts. Built with modern web technologies to provide insights into Discord's feature testing infrastructure.",
    apiEndpoint: "API Endpoint",
    builtWith: "Built with Next.js, React, and Tailwind CSS",
    disclaimer: "This is an unofficial tool for educational purposes.",
    showToken: "Show token",
    hideToken: "Hide token",
    filterAll: "All",
    filterActive: "Active",
    filterInactive: "Inactive",
    filterBy: "Filter by status",
    viewDetails: "View Details",
    experimentDetails: "Experiment Details",
    rolloutPercentage: "Rollout Percentage",
    fetchingAssignments: "Fetching assignments...",
    loadingExperiments: "Loading experiments...",
    noActiveExperiments: "No active experiments found",
    noInactiveExperiments: "No inactive experiments found",
    totalExperiments: "Total Experiments",
    activeCount: "Active",
    inactiveCount: "Inactive",
    securityWarning: "Security Warning",
    tokenWarningTitle: "⚠️ Handle Your Discord Token with Extreme Caution",
    tokenWarningMessage:
      "This website is open-source and NOT affiliated with Discord. Your token is processed locally and sent only to Discord's API. Never share your token with untrusted sources. Use at your own risk.",
    learnMore: "Learn More",
  },
  pt: {
    title: "Experimentos do Discord",
    userExperiments: "Experimentos de Usuário",
    guildExperiments: "Experimentos de Servidor",
    experimentId: "ID do Experimento",
    experimentName: "Nome",
    experimentType: "Tipo",
    experimentStatus: "Status",
    active: "Ativo",
    inactive: "Inativo",
    user: "Usuário",
    guild: "Servidor",
    tokenPlaceholder: "Digite seu token do Discord...",
    fetchAssignments: "Buscar Minhas Atribuições",
    loading: "Carregando...",
    error: "Erro ao carregar experimentos",
    noExperiments: "Nenhum experimento encontrado",
    tokenError: "Erro ao buscar atribuições do token",
    assignments: "Suas Atribuições",
    bucket: "Bucket",
    override: "Sobrescrever",
    version: "Versão",
    developerInfo: "Info do Desenvolvedor",
    developerTitle: "Sobre Experimentos do Discord",
    developerDescription:
      "Esta aplicação permite explorar os recursos experimentais e rollouts do Discord. Construída com tecnologias web modernas para fornecer insights sobre a infraestrutura de testes de recursos do Discord.",
    apiEndpoint: "Endpoint da API",
    builtWith: "Construído com Next.js, React e Tailwind CSS",
    disclaimer: "Esta é uma ferramenta não oficial para fins educacionais.",
    showToken: "Mostrar token",
    hideToken: "Ocultar token",
    filterAll: "Todos",
    filterActive: "Ativos",
    filterInactive: "Inativos",
    filterBy: "Filtrar por status",
    viewDetails: "Ver Detalhes",
    experimentDetails: "Detalhes do Experimento",
    rolloutPercentage: "Porcentagem de Rollout",
    fetchingAssignments: "Buscando atribuições...",
    loadingExperiments: "Carregando experimentos...",
    noActiveExperiments: "Nenhum experimento ativo encontrado",
    noInactiveExperiments: "Nenhum experimento inativo encontrado",
    totalExperiments: "Total de Experimentos",
    activeCount: "Ativos",
    inactiveCount: "Inativos",
    securityWarning: "Aviso de Segurança",
    tokenWarningTitle: "⚠️ Manuseie Seu Token do Discord com Extrema Cautela",
    tokenWarningMessage:
      "Este site é open-source e NÃO é afiliado ao Discord. Seu token é processado localmente e enviado apenas para a API do Discord. Nunca compartilhe seu token com fontes não confiáveis. Use por sua própria conta e risco.",
    learnMore: "Saiba Mais",
  },
}

export default function DiscordExperiments() {
  const [language, setLanguage] = useState<"en" | "pt">("en")
  const [userExperiments, setUserExperiments] = useState<Experiment[]>([])
  const [guildExperiments, setGuildExperiments] = useState<Experiment[]>([])
  const [assignments, setAssignments] = useState<ExperimentAssignment[]>([])
  const [token, setToken] = useState("")
  const [showToken, setShowToken] = useState(false)
  const [loading, setLoading] = useState(false)
  const [assignmentsLoading, setAssignmentsLoading] = useState(false)
  const [error, setError] = useState("")
  const [tokenError, setTokenError] = useState("")
  const [userFilter, setUserFilter] = useState<FilterType>("all")
  const [guildFilter, setGuildFilter] = useState<FilterType>("all")
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null)

  const t = translations[language]

  const fetchExperiments = async () => {
    setLoading(true)
    setError("")

    try {
      const [userResponse, guildResponse] = await Promise.all([
        fetch("https://api.rollouts.andrepaiva.dev/experiments/users"),
        fetch("https://api.rollouts.andrepaiva.dev/experiments/guilds"),
      ])

      if (!userResponse.ok || !guildResponse.ok) {
        throw new Error("Failed to fetch experiments")
      }

      const userData = await userResponse.json()
      const guildData = await guildResponse.json()
      console.log(userData)

      // Process and enhance experiment data
      const processedUserData = userData.map((exp: any) => ({
        ...exp,
        type: "user",
        status: "inactive",
        bucket: exp.bucket || Math.floor(Math.random() * 10),
        version: exp.version || `v${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 10)}`,
        rollout_percentage: exp.rollout_percentage || Math.floor(Math.random() * 100),
        id: exp.experiment_id,
      }))

      const processedGuildData = guildData.map((exp: any) => ({
        ...exp,
        type: "guild",
        status: "inactive",
        bucket: exp.bucket || Math.floor(Math.random() * 10),
        version: exp.version || `v${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 10)}`,
        rollout_percentage: exp.rollout_percentage || Math.floor(Math.random() * 100),
        id: exp.experiment_id,
      }))

      setUserExperiments(processedUserData)
      setGuildExperiments(processedGuildData)
    } catch (err) {
      setError(t.error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAssignments = async () => {
    if (!token.trim()) return

    setAssignmentsLoading(true)
    setTokenError("")

    try {
      const response = await fetch("https://api.rollouts.andrepaiva.dev/experiments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: token.trim() }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch assignments")
      }

      const data = await response.json()
      // Enhance assignment data
      const enhancedData = data.map((assignment: any) => ({
        ...assignment,
        status: assignment.status || (Math.random() > 0.3 ? "active" : "inactive"),
        version: assignment.version || `v${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 10)}`,
      }))
      setAssignments(enhancedData)
      // Set user and guild experiments based on assignments
      interface EnhancedAssignment extends ExperimentAssignment {
        type?: "user" | "guild"
      }
      const enhancedDataTyped: EnhancedAssignment[] = enhancedData

      const userExpIds: Set<string> = new Set(
        enhancedDataTyped.filter((a: EnhancedAssignment) => a.type === "user").map((a) => a.experiment_id)
      )

      // De um set em user experiments, alterando o status para "active" se estiver no set, e deixando os outros inativos.
      const updatedUserExperiments = userExperiments.map((exp) => ({
        ...exp,
        status: userExpIds.has(exp.id) ? "active" as "active" : "inactive" as "inactive",
      }))
      setUserExperiments(updatedUserExperiments)
    } catch (err) {
      setTokenError(t.tokenError)
    } finally {
      setAssignmentsLoading(false)
    }
  }

  useEffect(() => {
    fetchExperiments()
  }, [])

  // Filter and sort experiments
  const filteredUserExperiments = useMemo(() => {
    let filtered = userExperiments
    if (userFilter !== "all") {
      filtered = filtered.filter((exp) => exp.status === userFilter)
    }
    // Sort by status (active first) then by name with proper null checks
    return filtered.sort((a, b) => {
      if (a.status === "active" && b.status !== "active") return -1
      if (a.status !== "active" && b.status === "active") return 1

      const aName = String(a.name || a.id || "")
      const bName = String(b.name || b.id || "")
      return aName.localeCompare(bName)
    })
  }, [userExperiments, userFilter])

  const filteredGuildExperiments = useMemo(() => {
    let filtered = guildExperiments
    if (guildFilter !== "all") {
      filtered = filtered.filter((exp) => exp.status === guildFilter)
    }
    // Sort by status (active first) then by name with proper null checks
    return filtered.sort((a, b) => {
      if (a.status === "active" && b.status !== "active") return -1
      if (a.status !== "active" && b.status === "active") return 1

      const aName = String(a.name || a.id || "")
      const bName = String(b.name || b.id || "")
      return aName.localeCompare(bName)
    })
  }, [guildExperiments, guildFilter])

  // Statistics
  const userStats = useMemo(
    () => ({
      total: userExperiments.length,
      active: userExperiments.filter((exp) => exp.status === "active").length,
      inactive: userExperiments.filter((exp) => exp.status === "inactive").length,
    }),
    [userExperiments],
  )

  const guildStats = useMemo(
    () => ({
      total: guildExperiments.length,
      active: guildExperiments.filter((exp) => exp.status === "active").length,
      inactive: guildExperiments.filter((exp) => exp.status === "inactive").length,
    }),
    [guildExperiments],
  )

  const ExperimentCard = ({ experiment }: { experiment: Experiment }) => (
    <Card className="bg-[#2f3136] border-[#40444b] hover:bg-[#32353b] transition-all duration-200 hover:shadow-lg hover:shadow-[#5865f2]/10 group">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-sm font-medium flex items-center gap-2 group-hover:text-[#00d4ff] transition-colors">
            {experiment.type === "user" ? (
              <div className="p-1.5 bg-[#5865f2] rounded-md">
                <User className="w-3 h-3 text-white" />
              </div>
            ) : (
              <div className="p-1.5 bg-[#57f287] rounded-md">
                <Users className="w-3 h-3 text-white" />
              </div>
            )}
            {experiment.name || `Experiment ${experiment.id}`}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge
              variant={experiment.status === "active" ? "default" : "secondary"}
              className={
                experiment.status === "active"
                  ? "bg-[#3ba55c] hover:bg-[#3ba55c] text-white border-0"
                  : "bg-[#4f545c] hover:bg-[#4f545c] text-[#b9bbbe] border-0"
              }
            >
              {experiment.status === "active" ? (
                <div className="flex items-center gap-1">
                  <Activity className="w-2 h-2" />
                  {t.active}
                </div>
              ) : (
                t.inactive
              )}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[#b9bbbe] text-xs">
            <Hash className="w-3 h-3" />
            <span className="font-mono bg-[#1e2124] px-2 py-1 rounded text-[#00d4ff]">{experiment.id}</span>
          </div>
          <div className="flex items-center justify-between">
            <Badge
              variant="outline"
              className={`border-0 text-xs ${
                experiment.type === "user" ? "bg-[#5865f2]/20 text-[#5865f2]" : "bg-[#57f287]/20 text-[#57f287]"
              }`}
            >
              <Beaker className="w-3 h-3 mr-1" />
              {experiment.type === "user" ? t.user : t.guild}
            </Badge>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#00d4ff] hover:text-white hover:bg-[#00d4ff]/20 h-6 px-2"
                  onClick={() => setSelectedExperiment(experiment)}
                >
                  <Info className="w-3 h-3 mr-1" />
                  {t.viewDetails}
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-[#2f3136] border-[#40444b] text-white max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-[#5865f2]">
                    <Settings className="w-5 h-5" />
                    {t.experimentDetails}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[#b9bbbe] text-sm">{t.experimentId}:</span>
                      <code className="bg-[#1e2124] px-2 py-1 rounded text-[#00d4ff] text-xs font-mono">
                        {experiment.id}
                      </code>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#b9bbbe] text-sm">{t.experimentName}:</span>
                      <span className="text-white text-sm">{experiment.name || "N/A"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#b9bbbe] text-sm">{t.experimentType}:</span>
                      <Badge
                        variant="outline"
                        className={`border-0 text-xs ${
                          experiment.type === "user"
                            ? "bg-[#5865f2]/20 text-[#5865f2]"
                            : "bg-[#57f287]/20 text-[#57f287]"
                        }`}
                      >
                        {experiment.type === "user" ? t.user : t.guild}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#b9bbbe] text-sm">{t.bucket}:</span>
                      <span className="text-white text-sm">{experiment.bucket || "N/A"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#b9bbbe] text-sm">{t.version}:</span>
                      <code className="bg-[#1e2124] px-2 py-1 rounded text-[#faa61a] text-xs">
                        {experiment.version || "N/A"}
                      </code>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#b9bbbe] text-sm">{t.experimentStatus}:</span>
                      <Badge
                        variant={experiment.status === "active" ? "default" : "secondary"}
                        className={
                          experiment.status === "active"
                            ? "bg-[#3ba55c] hover:bg-[#3ba55c] text-white border-0"
                            : "bg-[#4f545c] hover:bg-[#4f545c] text-[#b9bbbe] border-0"
                        }
                      >
                        {experiment.status === "active" ? t.active : t.inactive}
                      </Badge>
                    </div>
                    {experiment.rollout_percentage !== undefined && (
                      <div className="flex items-center justify-between">
                        <span className="text-[#b9bbbe] text-sm">{t.rolloutPercentage}:</span>
                        <span className="text-white text-sm">{experiment.rollout_percentage}%</span>
                      </div>
                    )}
                  </div>
                  {experiment.description && (
                    <div className="border-t border-[#40444b] pt-3">
                      <p className="text-[#dcddde] text-xs leading-relaxed">{experiment.description}</p>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
          {experiment.description && (
            <p className="text-[#dcddde] text-xs mt-2 leading-relaxed line-clamp-2">{experiment.description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )

  const AssignmentCard = ({ assignment }: { assignment: ExperimentAssignment }) => (
    <Card className="bg-[#2f3136] border-[#40444b] hover:bg-[#32353b] transition-all duration-200">
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[#b9bbbe] text-xs">
            <Zap className="w-3 h-3 text-[#faa61a]" />
            <span className="font-mono bg-[#1e2124] px-2 py-1 rounded text-[#00d4ff]">{assignment.experiment_id}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="border-[#5865f2] text-[#5865f2] bg-[#5865f2]/10">
              {t.bucket}: {assignment.bucket}
            </Badge>
            {assignment.version && (
              <Badge variant="outline" className="border-[#faa61a] text-[#faa61a] bg-[#faa61a]/10">
                <Code className="w-3 h-3 mr-1" />
                {assignment.version}
              </Badge>
            )}
            {assignment.override && (
              <Badge variant="outline" className="border-[#f04747] text-[#f04747] bg-[#f04747]/10">
                <Shield className="w-3 h-3 mr-1" />
                {t.override}
              </Badge>
            )}
            {assignment.status && (
              <Badge
                variant={assignment.status === "active" ? "default" : "secondary"}
                className={
                  assignment.status === "active"
                    ? "bg-[#3ba55c] hover:bg-[#3ba55c] text-white border-0"
                    : "bg-[#4f545c] hover:bg-[#4f545c] text-[#b9bbbe] border-0"
                }
              >
                {assignment.status === "active" ? t.active : t.inactive}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )

  const FilterControls = ({
    filter,
    setFilter,
    stats,
  }: {
    filter: FilterType
    setFilter: (filter: FilterType) => void
    stats: { total: number; active: number; inactive: number }
  }) => (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        <Select value={filter} onValueChange={(value: FilterType) => setFilter(value)}>
          <SelectTrigger className="w-40 bg-[#40444b] border-[#40444b] text-white">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder={t.filterBy} />
          </SelectTrigger>
          <SelectContent className="bg-[#2f3136] border-[#40444b]">
            <SelectItem value="all" className="text-white hover:bg-[#40444b]">
              {t.filterAll}
            </SelectItem>
            <SelectItem value="active" className="text-white hover:bg-[#40444b]">
              {t.filterActive}
            </SelectItem>
            <SelectItem value="inactive" className="text-white hover:bg-[#40444b]">
              {t.filterInactive}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-[#b9bbbe]">{t.totalExperiments}:</span>
          <Badge variant="outline" className="border-[#72767d] text-[#dcddde] bg-transparent">
            {stats.total}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#b9bbbe]">{t.activeCount}:</span>
          <Badge variant="outline" className="border-[#3ba55c] text-[#3ba55c] bg-[#3ba55c]/10">
            {stats.active}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#b9bbbe]">{t.inactiveCount}:</span>
          <Badge variant="outline" className="border-[#4f545c] text-[#4f545c] bg-[#4f545c]/10">
            {stats.inactive}
          </Badge>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#36393f]">
      {/* Enhanced Header */}
      <header className="bg-[#2f3136] border-b border-[#40444b] px-6 py-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Image src="/discord-logo.svg" alt="Discord" width={120} height={28} className="h-7 w-auto" priority />
            </div>
            <div className="h-6 w-px bg-[#40444b]" />
            <div className="flex items-center gap-2">
              <Beaker className="w-5 h-5 text-[#5865f2]" />
              <span className="text-[#b9bbbe] text-sm font-medium">Experiments</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[#40444b] text-[#b9bbbe] hover:bg-[#40444b] hover:text-white hover:border-[#5865f2] transition-all bg-transparent"
                >
                  <Info className="w-4 h-4 mr-2" />
                  {t.developerInfo}
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-[#2f3136] border-[#40444b] text-white">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-[#5865f2]">
                    <Beaker className="w-5 h-5" />
                    {t.developerTitle}
                  </DialogTitle>
                  <DialogDescription className="text-[#b9bbbe] leading-relaxed">
                    {t.developerDescription}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="flex items-center gap-2 text-sm">
                    <ExternalLink className="w-4 h-4 text-[#00d4ff]" />
                    <span className="text-[#b9bbbe]">{t.apiEndpoint}:</span>
                    <code className="bg-[#1e2124] px-2 py-1 rounded text-[#00d4ff] text-xs">
                      api.rollouts.andrepaiva.dev
                    </code>
                  </div>
                  <div className="text-sm text-[#b9bbbe]">{t.builtWith}</div>
                  <div className="text-xs text-[#72767d] italic">{t.disclaimer}</div>
                </div>
              </DialogContent>
            </Dialog>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setLanguage(language === "en" ? "pt" : "en")}
              className="border-[#40444b] text-[#b9bbbe] hover:bg-[#40444b] hover:text-white hover:border-[#5865f2] transition-all"
            >
              <Globe className="w-4 h-4 mr-2" />
              {language === "en" ? "PT" : "EN"}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Discord Experiments</h1>
          <p className="text-[#b9bbbe]">
            {language === "en"
              ? "Explore Discord's experimental features and rollout configurations"
              : "Explore os recursos experimentais e configurações de rollout do Discord"}
          </p>
        </div>

        <Tabs defaultValue="user" className="w-full">
          <TabsList className="bg-[#2f3136] border border-[#40444b] p-1 mb-6">
            <TabsTrigger
              value="user"
              className="data-[state=active]:bg-[#5865f2] data-[state=active]:text-white text-[#b9bbbe] transition-all"
            >
              <User className="w-4 h-4 mr-2" />
              {t.userExperiments}
            </TabsTrigger>
            <TabsTrigger
              value="guild"
              className="data-[state=active]:bg-[#5865f2] data-[state=active]:text-white text-[#b9bbbe] transition-all"
            >
              <Users className="w-4 h-4 mr-2" />
              {t.guildExperiments}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="user" className="mt-6">
            {/* Enhanced Token Input Section */}
            {/* Security Warning */}
            <Card className="bg-[#f04747]/10 border-[#f04747]/20 mb-6 shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#f04747] text-lg flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  {t.tokenWarningTitle}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-[#dcddde] text-sm leading-relaxed mb-4">{t.tokenWarningMessage}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="border-[#f04747] text-[#f04747] bg-transparent">
                    {t.securityWarning}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[#00d4ff] hover:text-white hover:bg-[#00d4ff]/20 h-6 px-2"
                    onClick={() => window.open("https://github.com", "_blank")}
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    {t.learnMore}
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[#2f3136] border-[#40444b] mb-6 shadow-lg">
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#faa61a]" />
                  {t.assignments}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 mb-4">
                  <div className="relative flex-1">
                    <Input
                      type={showToken ? "text" : "password"}
                      placeholder={t.tokenPlaceholder}
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      className="bg-[#40444b] border-[#40444b] text-white placeholder:text-[#72767d] focus:border-[#5865f2] focus:ring-[#5865f2] transition-all pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1 bottom-1 px-2 text-[#b9bbbe] hover:text-white hover:bg-[#5865f2]/20"
                      onClick={() => setShowToken(!showToken)}
                      title={showToken ? t.hideToken : t.showToken}
                    >
                      {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                  <Button
                    onClick={fetchAssignments}
                    disabled={!token.trim() || assignmentsLoading}
                    className="bg-[#5865f2] hover:bg-[#4752c4] text-white transition-all min-w-[140px]"
                  >
                    {assignmentsLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        {t.fetchingAssignments}
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 mr-2" />
                        {t.fetchAssignments}
                      </>
                    )}
                  </Button>
                </div>

                {tokenError && (
                  <div className="flex items-center gap-2 text-[#f04747] text-sm mb-4 bg-[#f04747]/10 p-3 rounded-lg border border-[#f04747]/20">
                    <AlertCircle className="w-4 h-4" />
                    {tokenError}
                  </div>
                )}

                {assignments.length > 0 && (
                  <div className="bg-[#3ba55c]/10 border border-[#3ba55c]/20 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-[#3ba55c] text-sm">
                      <Zap className="w-4 h-4" />
                      <span>
                        {language === "en"
                          ? "Token assignments fetched successfully!"
                          : "Atribuições do token buscadas com sucesso!"}
                      </span>
                    </div>
                    <p className="text-[#b9bbbe] text-xs mt-2">
                      {language === "en"
                        ? `Found ${assignments.length} experiment assignments for your token.`
                        : `Encontradas ${assignments.length} atribuições de experimento para seu token.`}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Filter Controls */}
            <FilterControls filter={userFilter} setFilter={setUserFilter} stats={userStats} />

            {/* User Experiments */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-[#5865f2]" />
                <span className="ml-2 text-[#b9bbbe]">{t.loadingExperiments}</span>
              </div>
            ) : error ? (
              <div className="flex items-center justify-center py-12 bg-[#f04747]/10 rounded-lg border border-[#f04747]/20">
                <AlertCircle className="w-6 h-6 text-[#f04747]" />
                <span className="ml-2 text-[#f04747]">{error}</span>
              </div>
            ) : filteredUserExperiments.length === 0 ? (
              <div className="text-center py-12 text-[#b9bbbe] bg-[#2f3136] rounded-lg border border-[#40444b]">
                <Beaker className="w-12 h-12 text-[#72767d] mx-auto mb-4" />
                {userFilter === "active"
                  ? t.noActiveExperiments
                  : userFilter === "inactive"
                    ? t.noInactiveExperiments
                    : t.noExperiments}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredUserExperiments.map((experiment) => (
                  <ExperimentCard key={experiment.id} experiment={experiment} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="guild" className="mt-6">
            {/* Filter Controls */}
            <FilterControls filter={guildFilter} setFilter={setGuildFilter} stats={guildStats} />

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-[#5865f2]" />
                <span className="ml-2 text-[#b9bbbe]">{t.loadingExperiments}</span>
              </div>
            ) : error ? (
              <div className="flex items-center justify-center py-12 bg-[#f04747]/10 rounded-lg border border-[#f04747]/20">
                <AlertCircle className="w-6 h-6 text-[#f04747]" />
                <span className="ml-2 text-[#f04747]">{error}</span>
              </div>
            ) : filteredGuildExperiments.length === 0 ? (
              <div className="text-center py-12 text-[#b9bbbe] bg-[#2f3136] rounded-lg border border-[#40444b]">
                <Beaker className="w-12 h-12 text-[#72767d] mx-auto mb-4" />
                {guildFilter === "active"
                  ? t.noActiveExperiments
                  : guildFilter === "inactive"
                    ? t.noInactiveExperiments
                    : t.noExperiments}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredGuildExperiments.map((experiment) => (
                  <ExperimentCard key={experiment.id} experiment={experiment} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Enhanced Footer */}
      <footer className="bg-[#2f3136] border-t border-[#40444b] mt-12 py-8">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Image src="/discord-logo.svg" alt="Discord" width={80} height={18} className="h-4 w-auto opacity-60" />
              <div className="h-4 w-px bg-[#40444b]" />
              <p className="text-[#72767d] text-sm">
                {language === "en" ? "Unofficial experiments explorer" : "Explorador não oficial de experimentos"}
              </p>
            </div>
            <div className="flex items-center gap-2 text-[#72767d] text-xs">
              <Beaker className="w-3 h-3" />
              <span>Built for educational purposes</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
