package br.com.fatec.reveste.controller;

import br.com.fatec.reveste.dto.CampanhaRequestDTO;
import br.com.fatec.reveste.dto.CampanhaResponseDTO;
import br.com.fatec.reveste.exception.ErrorResponse;
import br.com.fatec.reveste.service.CampanhaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campanhas")
@Tag(name = "Campanhas Solidárias", description = "Operações para gerenciamento de campanhas de arrecadação comunitárias")
public class CampanhaController {

    private final CampanhaService service;

    public CampanhaController(CampanhaService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Listar todas as campanhas", description = "Retorna a listagem de todas as campanhas solidárias cadastradas.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Campanhas retornadas com sucesso",
                    content = @Content(mediaType = "application/json", array = @ArraySchema(schema = @Schema(implementation = CampanhaResponseDTO.class))))
    })
    public ResponseEntity<List<CampanhaResponseDTO>> listarTodas() {
        return ResponseEntity.ok(service.listarTodas());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar campanha por ID", description = "Retorna os detalhes de uma campanha específica.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Campanha encontrada",
                    content = @Content(mediaType = "application/json", schema = @Schema(implementation = CampanhaResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Campanha não encontrada",
                    content = @Content(mediaType = "application/json", schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ResponseEntity<CampanhaResponseDTO> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscarPorId(id));
    }

    @PostMapping
    @Operation(summary = "Criar nova campanha", description = "Cadastra uma nova campanha solidária no sistema.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Campanha criada com sucesso",
                    content = @Content(mediaType = "application/json", schema = @Schema(implementation = CampanhaResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Dados inválidos",
                    content = @Content(mediaType = "application/json", schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ResponseEntity<CampanhaResponseDTO> criar(
            @Valid @RequestBody CampanhaRequestDTO dto) {
        CampanhaResponseDTO criada = service.criar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar campanha", description = "Atualiza os dados de uma campanha existente.")
    public ResponseEntity<CampanhaResponseDTO> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody CampanhaRequestDTO dto) {
        return ResponseEntity.ok(service.atualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir campanha", description = "Remove uma campanha específica pelo ID.")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
