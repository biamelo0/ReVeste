package br.com.fatec.reveste.repository;

import br.com.fatec.reveste.model.Campanha;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CampanhaRepository extends JpaRepository<Campanha, Long> {
    List<Campanha> findByStatusIgnoreCase(String status);
}
