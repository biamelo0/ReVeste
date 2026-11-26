package br.com.fatec.reveste.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "campanhas")
public class Campanha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false, length = 120)
    private String organizador;

    @Column(nullable = false, length = 150)
    private String local;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "itens_prioritarios", length = 500)
    private String itensPrioritarios;

    @Column(length = 80)
    private String periodo;

    @Column(nullable = false)
    private Integer arrecadado = 0;

    @Column(nullable = false)
    private Integer meta = 500;

    @Column(name = "familias_atendidas", nullable = false)
    private Integer familiasAtendidas = 0;

    @Column(nullable = false, length = 30)
    private String status = "Ativa";

    @Column(name = "data_cadastro", nullable = false)
    private LocalDateTime dataCadastro;

    public Campanha() {
        this.dataCadastro = LocalDateTime.now();
    }

    public Campanha(String nome, String organizador, String local, String descricao,
                    String itensPrioritarios, String periodo, Integer meta) {
        this();
        this.nome = nome;
        this.organizador = organizador;
        this.local = local;
        this.descricao = descricao;
        this.itensPrioritarios = itensPrioritarios;
        this.periodo = periodo;
        this.meta = meta != null ? meta : 500;
        this.arrecadado = 0;
        this.familiasAtendidas = 0;
        this.status = "Ativa";
    }


    //Regra de negocio para estimar o impacto das pessas, em media 4,5 peças por familia (0.22)
    public void registrarArrecadacao(int quantidadePecas) {
        if (quantidadePecas > 0) {
            this.arrecadado += quantidadePecas;
            this.familiasAtendidas = (int) Math.round(this.arrecadado * 0.22);
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getOrganizador() {
        return organizador;
    }

    public void setOrganizador(String organizador) {
        this.organizador = organizador;
    }

    public String getLocal() {
        return local;
    }

    public void setLocal(String local) {
        this.local = local;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String getItensPrioritarios() {
        return itensPrioritarios;
    }

    public void setItensPrioritarios(String itensPrioritarios) {
        this.itensPrioritarios = itensPrioritarios;
    }

    public String getPeriodo() {
        return periodo;
    }

    public void setPeriodo(String periodo) {
        this.periodo = periodo;
    }

    public Integer getArrecadado() {
        return arrecadado;
    }

    public void setArrecadado(Integer arrecadado) {
        this.arrecadado = arrecadado;
    }

    public Integer getMeta() {
        return meta;
    }

    public void setMeta(Integer meta) {
        this.meta = meta;
    }

    public Integer getFamiliasAtendidas() {
        return familiasAtendidas;
    }

    public void setFamiliasAtendidas(Integer familiasAtendidas) {
        this.familiasAtendidas = familiasAtendidas;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getDataCadastro() {
        return dataCadastro;
    }

    public void setDataCadastro(LocalDateTime dataCadastro) {
        this.dataCadastro = dataCadastro;
    }

    // Sobrescrever equals e hashCode baseado no ID é padrão em JPA/Hibernate:
    // Se não sobrescrever, o Java usa == (endereço de memória), então 2 instâncias com id=1 seriam "diferentes"
    @Override
    public boolean equals(Object o) {
        if (this == o) return true; // Mesma referência na memória
        if (o == null || getClass() != o.getClass()) return false; // Evita NullPointerException e compara classes
        Campanha campanha = (Campanha) o; // Cast seguro após validar o tipo acima
        return Objects.equals(id, campanha.id); // No banco, a identidade é a chave primária (ID)
    }

    @Override
    public int hashCode() {
        return Objects.hash(id); // Contrato do Java: se equals for true, o hashCode DEVE ser idêntico
    }
}
