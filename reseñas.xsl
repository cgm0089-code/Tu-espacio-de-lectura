<?xml version="1.0" encoding="UFT-8"?>
<xsl.stylesheet version="1.0" 
	xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
		
	<!-- Esta es la plantilla principal-->
	<xsl:template match="/">
		<div>
			<h2>Lista de reseñas</h2>
			
			<ul>
				<!-- Aquí recorremos cada reseña -->
				<xsl:for-each select="reseñas/reseña">
					<li>	
						<br>
							<strong>Usuario:</strong>
							<xsl:value-of select="Usuario"/>
						</br>
						<br>
							<strong>Puntuación:</strong>
							<xsl:value-of select="Puntuación"/>
						</br>
						<br>
							<strong>Comentario:</strong>
							<xsl:value-of select="Comentario"/>
						</br>
						<br>
							<strong>Fecha:</strong>
							<xsl:value-of select="Fecha"/>
						</br>
					</li>
				</xsl:for-each>
			</ul>
		</div>
	</xsl:template>
</xsl.stylesheet>