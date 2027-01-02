using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TabletopStats.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UpdateCampaignGameMasterRelation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "GameMasterId",
                table: "Campaigns",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Campaigns_GameMasterId",
                table: "Campaigns",
                column: "GameMasterId");

            migrationBuilder.AddForeignKey(
                name: "FK_Campaigns_Persons_GameMasterId",
                table: "Campaigns",
                column: "GameMasterId",
                principalTable: "Persons",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Campaigns_Persons_GameMasterId",
                table: "Campaigns");

            migrationBuilder.DropIndex(
                name: "IX_Campaigns_GameMasterId",
                table: "Campaigns");

            migrationBuilder.DropColumn(
                name: "GameMasterId",
                table: "Campaigns");
        }
    }
}
